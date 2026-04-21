const models = require("../../../models")
const {sequelize} = require("../../../config/database");

exports.getMaterial = async (req, client) => {
    const params = {
        IR_MATNR_RANGE: [
            {
                SIGN: 'I',
                OPTION: 'CP',
                LOW: '0000000006000*',
                HIGH: '',
            },
            {
                SIGN: 'I',
                OPTION: 'CP',
                LOW: '0000000008000*',
                HIGH: '',
            }
        ]
    }
    const dataMaterial = await client.call('ZA01_BAPI_MATERIAL_GET_ALL', params);

    // ===== POPULATE INTO DB ===== //
    const transaction = await sequelize.transaction()
    try {
        // Grouping for Po Text
        let longTextMaterial = {}
        for(let i of dataMaterial['ET_MATERIALLONGTEXTLIST']){
            if(longTextMaterial[i['MATNR_EXT']]){
                longTextMaterial[i['MATNR_EXT']] += `\n${i['TEXT_LINE']}`
            } else {
                longTextMaterial[i['MATNR_EXT']] = `${i['TEXT_LINE']}`
            }
        }

        // Upsert into eu_materials
        for(let item of dataMaterial["ET_MATLIST"]){
            console.log("eu_materials", item['MATNR_EXT'])
            await models.EuMaterial.upsert({
                    material_number: item['MATNR_EXT'],
                    uom_sap: item['MEINS'],
                    short_description: item['MAKTX'],
                    long_description: longTextMaterial[item['MATNR_EXT']] || null,
                    uom: item['MEINS_EXT'],
                    material_group: item['MATKL'],
                    source_type: 'sap',
                    condition: 'new',
                    category: 'Inventory',
                    created_by: req.user.user_code,
                    updated_by: req.user.user_code,
                }, 
                {transaction, req, models}
            )
        }

        // Upsert into eu_plants
        for(let item of dataMaterial["ET_MATPLANTLIST"]){
            console.log("eu_plants", `${item['MATNR_EXT']}-${item['EKGRP']}`)
            await models.EuMaterial.update(
                {
                    purchasing_group: (item['EKGRP'] != '') ? item['EKGRP'] : null,
                }, 
                {
                    where: { material_number: item['MATNR_EXT'] }
                },
                {transaction, req, models}
            )

            await models.EuPlant.upsert({
                material_number: item['MATNR_EXT'],
                safety_stock: parseInt(item['MINBE']),
                mrp_type: item['DISMM'],
                plant: item['WERKS'],
                eu_plant_code: `${item['MATNR_EXT']}-${item['WERKS']}`,
            }, {transaction, req, models})
        }

        // ===== START POPULATE MATERIAL VALUATION ===== //

        // Grouping, if only one get blank valuation else get BWTAR = A-NEW
        const groupedMatVal = Object.values(
            dataMaterial.ET_MATVALTYPELIST.reduce((acc, item) => {
                const key = item.MATNR_EXT;
                acc[key] = acc[key] || [];
                acc[key].push(item);
                return acc;
            }, {})
        ).flatMap(group => {
            if (group.length === 1) {
                return group[0]; // Only one, return it as-is
            }
            
            const selected = group.find(item => item.BWTAR === 'A-NEW'); // More than one, return only item with BWTAR === 'A-NEW'
            return selected ? selected : []; // If not found, skip
        });

        // Re-indexing
        const resultMatVal = groupedMatVal.map(item => ({
            eu_plant_code: item.MATNR_EXT + '-' + item.WERKS,
            valuation_type: item.BWTAR
        }));

        // Insert into eu_plants for valuation type
        for(const a of resultMatVal) {
            console.log("eu_plants valuation ", a.eu_plant_code)
            await models.EuPlant.update(
                {
                    valuation_type: a.valuation_type
                },
                {
                    where: { eu_plant_code: a.eu_plant_code }
                }
            );
        }

        // ===== START POPULATE MATERIAL LOCATIONS ===== //

        // Re-indexing
        const resultMatSbin = dataMaterial.ET_MATSLOCLIST.map(item => ({
            eu_location_code: item.MATNR_EXT + '-' + item.WERKS + '-' + item.LGORT,
            material_number: item.MATNR_EXT,
            plant: item.WERKS, 
            location: item.LGORT, 
            storage_bin: item.LGPBE
        }));

        // Insert into eu_locations for storage bin
        for(const b of resultMatSbin) {
            console.log("eu_locations", b.eu_location_code)
            await models.EuLocation.upsert(
                {
                    eu_location_code: b.eu_location_code,
                    material_number: b.material_number,
                    plant_location: b.plant + '-' + b.location,
                    storage_bin: b.storage_bin,
                },
                {transaction, req, models}
            );
        }

        await transaction.commit()
    } catch (error) {
        throw new Error(error.message)
    }
}