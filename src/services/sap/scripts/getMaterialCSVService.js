const models = require("../../../models")
const {sequelize} = require("../../../config/database");
const sapConnection = require("../sapConnectionService");
const getFileFTP = require("../../../utils/getFileFTP");
const formattedDate = require("../../../utils/formatedDate");
// const fs = require('fs');


exports.getMaterial = async (req, authSapData= {username: "", password: ""}) => {
    let transaction = await sequelize.transaction();
    // const date = await formattedDate.getDate()
    const date = "20260401";
    const now = new Date();

    try {
        const connection = await sapConnection.getSapConnection('FTP-HCML-DEV');

        // Integration for Eu Material
        const resultFTPMaterialMaster = await getFileFTP.getData(connection, `MM-MASTER-${date}.csv`, authSapData);
        const resultFTPMaterialDescription = await getFileFTP.getData(connection, `MM-DESCRIPTION-${date}.csv`, authSapData);

        const materials = parsePipeCSV(resultFTPMaterialMaster);
        const textRowsParsed = parsePipeCSV(resultFTPMaterialDescription);

        const joinMaterialDescription = joinLongText(materials, textRowsParsed);

        const inventoryMap = new Map();
        const manufactureMap = new Map();

        for (const item of joinMaterialDescription) {
            const matNumber = item['MATERIAL_NUMBER'];

            if (!matNumber) continue;

            if (matNumber.startsWith('4')) {
                const manufacturePayload = {
                    mpn_number: item['MATERIAL_NUMBER'],
                    material_number: item['INTL_MATERIAL_NUMBER'],
                    manufacture_code: item['MANUFACTURER'],
                    spn: generateSPN(item['MFR_PART_NO']),
                    manufacture_part_number: item['MFR_PART_NO'],
                    manufacture_ref: item['MFR_PART_NO'],
                    created_by: req.user.user_code,
                    updated_by: req.user.user_code,
                    updated_at: now
                };
                manufactureMap.set(matNumber, manufacturePayload);
            } else {
                const inventoryPayload = {
                    material_number: item['MATERIAL_NUMBER'],
                    uom_sap: item['UOM'],
                    short_description: item['MATERIAL_SHORTTEXT'],
                    long_description: item['LONG_TEXT'] || null,
                    uom: item['UOM'],
                    material_group: item['MAT_GROUP'],
                    material_type: item['MATERIAL_TYPE'],
                    source_type: 'sap',
                    condition: 'new',
                    category: 'Inventory',
                    created_by: req.user.user_code,
                    updated_by: req.user.user_code,
                    updated_at: now
                };

                inventoryMap.set(matNumber, inventoryPayload);
            }
        }

        const inventoryPayload = Array.from(inventoryMap.values());
        const manufacturePayload = Array.from(manufactureMap.values());

        await bulkCreateInBatches(
            models.EuMaterial,
            inventoryPayload,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'uom_sap',
                    'short_description',
                    'long_description',
                    'uom',
                    'material_group',
                    'material_type',
                    'updated_by',
                    'updated_at'
                ],
                conflictAttributes: ['material_number']
            },
            1000
        )
        await transaction.commit();

        // Insert Manufacture
        transaction = await sequelize.transaction();
        await bulkCreateInBatches(
            models.EuManufacturers,
            manufacturePayload,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'material_number',
                    'manufacture_part_number',
                    'manufacture_ref',
                    'manufacture_code',
                    'spn',
                    'updated_by',
                    'updated_at'
                ],
                conflictAttributes: ['mpn_number']
            },
            1000
        )
        await transaction.commit();

        //Integration for AMPL
        transaction = await sequelize.transaction();
        const resultFTPAMPL = await getFileFTP.getData(connection, `MM-MATERIALAMPL-${date}.csv`, authSapData);
        const amplData = parsePipeCSV(resultFTPAMPL);

        let no = 1;
        const amplPayload = amplData
            .filter(item => item['BMATN'] && item['BMATN'].trim() !== '')
            .map(item => ({
                mpn_number: item['EMATN'],
                valid_from: formatDateDot(item['DATUV']),
                valid_to: formatDateDot(item['DATUB']),
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
                updated_at: now
            }));

        const existingManufacturers = await models.EuManufacturers.findAll({
            attributes: ['mpn_number', 'manufacture_ref', 'material_number', 'manufacture_code'],
            raw: true
        });

        const existingMap = new Map(
            existingManufacturers.map(item => [item.mpn_number, item])
        );

        const updateOnlyPayload = amplPayload
            .filter(item => existingMap.has(item.mpn_number))
            .map(item => ({
                ...item,
                manufacture_ref: existingMap.get(item.mpn_number).manufacture_ref,
                manufacture_code: existingMap.get(item.mpn_number).manufacture_code,
                material_number: existingMap.get(item.mpn_number).material_number,
            }));

        await bulkCreateInBatches(
            models.EuManufacturers,
            updateOnlyPayload,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'valid_from',
                    'valid_to',
                    'updated_by',
                    'updated_at'
                ],
                conflictAttributes: ['mpn_number']
            },
            1000
        )
        await transaction.commit();

        // Integration for Eu Plant and Eu Valuation
        transaction = await sequelize.transaction();
        const resultFTPMaterialPlant = await getFileFTP.getData(connection, `MM-PLANT-${date}.csv`, authSapData);
        const plants = parsePipeCSV(resultFTPMaterialPlant);

        const { payloadPlant, payloadValuation } = plants.reduce((acc, item) => {
            const matNumber = item["MATERIAL_NUMBER"];

            if (!matNumber || matNumber.startsWith('4')) {
                return acc;
            }

            acc.payloadPlant.push({
                eu_plant_code: `${matNumber}-${item["PLANT"]}`,
                material_number: matNumber,
                plant: item["PLANT"],
                safety_stock: Math.floor(parseFloat(item["REORDER_POINT"]?.replace(/\./g, '').replace(',', '.') || '0')) || 0,
                mrp_type: item['MRP_TYPE'],
                profit_center: item["PROFIT_CENTER"]?.trim() || null,
                pur_group: item["PURCH_GROUP"]?.trim() || null,
                reorder_point: Math.floor(parseFloat(item["REORDER_POINT"]?.replace(/\./g, '').replace(',', '.') || '0')) || 0,
                max_stock: Math.floor(parseFloat(item["MAX_LEVEL"]?.replace(/\./g, '').replace(',', '.') || '0')) || 0,
                forecast_model: item["FORECAST_MODEL"],
                historical_period: item["HIST_PERIOD"],
                mrp_controller: item["MRP_CONTROLLER"],
                lot_size: item["LOT_SIZE"],
                planned_delivery: item["PLANNED_DLV"],
                gr_time: item["gr_time"],
                updated_at: new Date()
            });

            acc.payloadValuation.push({
                material_number: matNumber,
                valuation_area: item["PLANT"],
                valuation_class: item["VAL_CLASS"]?.trim() || null,
                valuation_type: item["VAL_TYPE"]?.trim() || "",
                valuation_category: item['VAL_CAT'],
                moving_price: item["MOVING_PR"].replace(/\./g, '').replace(',', '.'),
                stock_class: item["STOCK_CLASS"],
                updated_at: new Date()
            });

            return acc;
        }, { payloadPlant: [], payloadValuation: [] });

        await bulkCreateInBatches(
            models.EuPlant,
            payloadPlant,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'material_number',
                    'plant',
                    'safety_stock',
                    'mrp_type',
                    'profit_center',
                    'pur_group',
                    'reorder_point',
                    'max_stock',
                    'forecast_model',
                    'historical_period',
                    'mrp_controller',
                    'lot_size',
                    'planned_delivery',
                    'gr_time',
                    'updated_at'
                ],
                conflictAttributes:['eu_plant_code'],
            },
            1000
        )

        await bulkCreateInBatches(
            models.EuValuation,
            payloadValuation,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'valuation_area',
                    'valuation_class',
                    'valuation_type',
                    'valuation_category',
                    'moving_price',
                    'stock_class',
                    'updated_at'
                ],
                conflictAttributes: ['material_number', 'valuation_area'],
            },
            1000
        )
        await transaction.commit();

        // Integrations for Eu Location
        transaction = await sequelize.transaction();
        const resultFTPMaterialLocation = await getFileFTP.getData(connection, `MM-SLOC-${date}.csv`, authSapData);
        const locations = parsePipeCSV(resultFTPMaterialLocation);
        const payloadLocation = locations.map(item => ({
            eu_location_code: `${item.MATNR}-${item.WERKS}-${item.LGORT}`,
            material_number: item.MATNR,
            plant_location: `${item.WERKS}-${item.LGORT}`,
            storage_bin: item.LGPBE,
            update_at: new Date(),
        }));


        await bulkCreateInBatches(
            models.EuLocation,
            payloadLocation,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'material_number',
                    'plant_location',
                    'storage_bin',
                    'updated_at'
                ],
                conflictAttributes: ['eu_location_code'],
            },
            1000
        )

        await transaction.commit();

        // Integrations for Eu Char Value and Characteristic Item Name Value
        transaction = await sequelize.transaction();
        const resultFTPMaterialCharValue = await getFileFTP.getData(connection, `MM-MATERIALCHARVALUE-${date}.csv`, authSapData);
        const charValues = parsePipeCSV(resultFTPMaterialCharValue);
        const payloadCharValue = charValues
            .filter(item => {
                const matnr = String(item.MATNR || '');
                const validMatnr = matnr.startsWith('6') || matnr.startsWith('8');
                const validAtwrt = item.ATWRT && item.ATWRT.trim() !== '';
                return validMatnr && validAtwrt;
            })
            .map(item => ({
                material_number: item.MATNR,
                cin_code: `${item.CLASS}-${item.IMERK}`,
                cinv_code: `${item.IMERK}-${item.ATWRT
                    ?.replace(/['"]/g, '')
                    .trim()
                    .replace(/\s+/g, '_')
                    .toUpperCase()
                }`,
                view: "x",
                is_multiple: "MULTIPLE",
                ATINN: item.ATINN,
                ATWRT: item.ATWRT,
                update_at: new Date(),
            }));

        // Update Class Material
        transaction = await sequelize.transaction();
        const payloadMaterialChar = [
            ...new Map(
                charValues
                    .filter(item => {
                        const matnr = String(item.MATNR || '');
                        const classValue = (item.CLASS || '').trim().toUpperCase();

                        return (
                            (matnr.startsWith('6') || matnr.startsWith('8')) &&
                            classValue !== 'REFERENCES'
                        );
                    })
                    .map(item => [
                        item.MATNR,
                        {
                            material_number: item.MATNR,
                            inc: item.CLASS.trim(),
                            created_by:req.user.user_code,
                            updated_by:req.user.user_code,
                        }
                    ])
            ).values()
        ]

        // const csvINCMaterialNumbers = payloadMaterialChar.map(p => p.material_number);
        // const dbINCMaterialNumbers = await models.EuMaterial.findAll({
        //     attributes: ['material_number'],
        //     where: {
        //         material_number: csvINCMaterialNumbers,
        //     },
        //     raw: true,
        // });
        // const dbINCMaterialNumberSet = new Set(dbINCMaterialNumbers.map(d => d.material_number));
        // const missingINCMaterialNumbers = csvINCMaterialNumbers.filter(mn => !dbINCMaterialNumberSet.has(mn));
        //
        // const missingINCSet = new Set(missingINCMaterialNumbers);
        // const filteredPayloadINC = payloadMaterialChar.filter(p =>
        //     !missingINCSet.has(p.material_number)
        // );

        await bulkCreateInBatches(
            models.EuMaterial,
            payloadMaterialChar,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'inc',
                    'created_by',
                    'updated_by'
                ],
                conflictAttributes: ['material_number'],
            },
            1000
        )
        await transaction.commit();

        // Check Existing Cin Code
        // const existingCIN = await models.CharacteristicItemName.findAll({
        //     attributes: ['code'],
        //     raw: true
        // });
        //
        // const existingCINSet = new Set(
        //     existingCIN.map(item => item.code)
        // );

        // const missingCINPayload = payloadCharValue.filter(item =>
        //     !existingCINSet.has(item.cin_code)
        // );
        //
        // const materialCINMap = {};
        //
        // missingCINPayload.forEach(item => {
        //     if (!materialCINMap[item.material_number]) {
        //         materialCINMap[item.material_number] = [];
        //     }
        //     materialCINMap[item.material_number].push(item.cin_code);
        // });

        // const totalMaterial = Object.keys(materialCINMap).length;

//         let content = `# Missing CIN per Material
// **Total Material:** ${totalMaterial}
// **Total CIN Missing:** ${missingCINPayload.length}
//
// ---
//
// `;
//
//         for (const mat in materialCINMap) {
//             content += `## ${mat}\n`;
//             materialCINMap[mat].forEach(cin => {
//                 content += `- ${cin}\n`;
//             });
//             content += '\n';
//         }
//
//         fs.writeFileSync('missing_cin_detail.md', content, 'utf-8');
//
//         console.log('Total payload:', payloadCharValue.length);
//         console.log('Sudah ada:', payloadCharValue.length - missingCINPayload.length);
//         console.log('Belum ada:', missingCINPayload.length);

        //Check Existing Cinv Code
        transaction = await sequelize.transaction();
        const csvCinvCodes = payloadCharValue.map(p => p.cinv_code);
        const dbCinvCodes = await models.CharacteristicItemNameValue.findAll({
            attributes: ['cinv_code'],
            where: {
                cinv_code: csvCinvCodes,
            },
            raw: true,
        });

        const dbCinvCodeSet = new Set(dbCinvCodes.map(d => d.cinv_code));
        const missingCharValues = payloadCharValue.filter(p => !dbCinvCodeSet.has(p.cinv_code));
        const uniquePayloadMap = new Map();

        missingCharValues
            .filter(item => item.ATWRT && item.ATWRT.trim() !== '')
            .forEach(item => {
                const cinv_code = `${item.ATINN}-${item.ATWRT
                    .replace(/['"]/g, '')
                    .trim()
                    .replace(/\s+/g, '_')
                    .toUpperCase()}`;

                // Kalau belum ada di Map, simpan
                if (!uniquePayloadMap.has(cinv_code)) {
                    uniquePayloadMap.set(cinv_code, {
                        cinv_code,
                        characteristic_code: item.ATINN,
                        characteristic_value: item.ATWRT.trim(),
                        approved: 1,
                        created_by: req.user.user_code,
                        updated_by: req.user.user_code,
                        updated_at: now,
                    });
                }
            });

        const payloadCharacteristicItemNameValue = Array.from(uniquePayloadMap.values());
        await bulkCreateInBatches(
            models.CharacteristicItemNameValue,
            payloadCharacteristicItemNameValue,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'characteristic_code',
                    'characteristic_value',
                    'updated_by',
                    'updated_at',
                ],
                conflictAttributes: ['cinv_code'],
            },
            1000
        )
        await transaction.commit();

        const csvMaterialNumbers = payloadCharValue.map(p => p.material_number);
        const dbMaterialNumbers = await models.EuMaterial.findAll({
            attributes: ['material_number'],
            where: {
                material_number: csvMaterialNumbers,
            },
            raw: true,
        });
        const dbMaterialNumberSet = new Set(dbMaterialNumbers.map(d => d.material_number));
        const missingMaterialNumbers = csvMaterialNumbers.filter(mn => !dbMaterialNumberSet.has(mn));

        const missingSet = new Set(missingMaterialNumbers);

        const filteredPayloadCharValue = payloadCharValue.filter(p =>
            !missingSet.has(p.material_number)
        );

        transaction = await sequelize.transaction();
        await bulkCreateInBatches(
            models.EuCharacteristicValue,
            filteredPayloadCharValue,
            {
                req,
                models,
                transaction,
                updateOnDuplicate: [
                    'view',
                    'is_multiple',
                    'updated_at'
                ],
                conflictAttributes: ['material_number', 'cin_code', 'cinv_code'],
            },
            1000
        )

        await transaction.commit();
        return true;
    } catch (error) {
        await transaction.rollback();
        throw new Error(error.message);
    }
}

function parsePipeCSV(rows) {
    const headers = rows[0].split('|');

    return rows.slice(1).map(row => {
        const values = row.split('|');
        const obj = {};

        headers.forEach((header, index) => {
            obj[header] = values[index] || "";
        });

        return obj;
    });
}

function joinLongText(materials, longText) {
    const textMap = {};

    longText.forEach(row => {
        const matnr = row.MATNR;
        const line = row.TEXT_LINE.trim();

        if (!textMap[matnr]) {
            textMap[matnr] = {
                title: "",
                lines: []
            };
        }

        // kalau diawali ===
        if (line.startsWith("==")) {
            textMap[matnr].title = line;
        } else {
            textMap[matnr].lines.push(line);
        }
    });

    // final formatting
    Object.keys(textMap).forEach(matnr => {
        const { title, lines } = textMap[matnr];

        const body = lines.join("");

        textMap[matnr] = title
            ? `${title}\n${body}`
            : body;
    });

    // merge ke material
    return materials.map(mat => ({
        ...mat,
        LONG_TEXT: textMap[mat.MATERIAL_NUMBER] || ""
    }));
}

function chunkArray(array, size) {
    const result = []
    for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size))
    }
    return result
}

async function bulkCreateInBatches(model, payload, options, batchSize = 1000) {
    const chunks = chunkArray(payload, batchSize)

    for (const [index, chunk] of chunks.entries()) {
        console.log(`start ${model.name} batch ${index + 1}/${chunks.length} done`)
        await model.bulkCreate(chunk, {
            ...options,
            individualHooks: false
        })
        console.log(`${model.name} batch ${index + 1}/${chunks.length} done`)
    }
}

function generateSPN(value) {
    if (!value) return null;

    return value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, ''); // hapus semua selain huruf & angka
}

function formatDateDot(value) {
    if (!value) return null;

    const parts = value.split('.'); // [DD, MM, YYYY]
    if (parts.length !== 3) return null;

    const [day, month, year] = parts;

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}