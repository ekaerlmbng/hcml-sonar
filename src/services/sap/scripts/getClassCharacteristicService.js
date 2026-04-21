const models = require("../../../models")
const {sequelize} = require("../../../config/database");
const sapConnection = require("../sapConnectionService");
const getFileFTP = require("../../../utils/getFileFTP");
const formattedDate = require("../../../utils/formatedDate");

exports.getClassCharacteristic = async (req, authSapData = {username:"", password:""}) => {
    try {
        const date = await formattedDate.getDate()
        const connection = await sapConnection.getSapConnection('FTP-HCML-DEV');
        const now = new Date();
        const BATCH_SIZE = 1000;

        //Intgration for Characteristic
        let transaction = await sequelize.transaction();
        const resultFTPCharacteristic = await getFileFTP.getData(connection, `MD-CLASSCHARACTERISTIC-${date}.csv`, authSapData);
        const characteristics = parseCsv(resultFTPCharacteristic);

        const uniqueCharacteristics = [
            ...new Map(
                characteristics.map(item => [
                    `${item.IMERK}`,
                    item
                ])
            ).values()
        ];

        const payloadCharacteristic = uniqueCharacteristics.map(item => ({
            code: item.IMERK,
            characteristic: item.ATBEZ,
            char_sap: item.ATBEZ,
            single_or_multiple: "MULTIPLE",
            free_text:(item.ATGLA === "X") ? true : false,
            created_by: req.user.user_code,
            updated_by: req.user.user_code,
            created_at: now,
            updated_at: now
        }));

        const totalBatchCharacteristic = Math.ceil(payloadCharacteristic.length / BATCH_SIZE);
        for (let i = 0; i < payloadCharacteristic.length; i += BATCH_SIZE) {
            const batch = payloadCharacteristic.slice(i, i + BATCH_SIZE);

            await models.Characteristic.bulkCreate(batch, {
                transaction,
                updateOnDuplicate: [
                    'characteristic',
                    'char_sap',
                    'status',
                    'free_text',
                    'updated_by',
                    'updated_at',
                ],
                conflictAttributes: ['code']
            });
            console.log(`batch characteristic: ${(i/BATCH_SIZE)+1} of ${totalBatchCharacteristic}`);
        }

        await transaction.commit();

        // Integration for Item Name
        transaction = await sequelize.transaction();
        const resultFTPItemName = await getFileFTP.getData(connection, `MD-CLASS-${date}.csv`, authSapData);
        const itemNames = parseCsv(resultFTPItemName);

        const payloadItemName = itemNames.map(item => ({
            client: "HCML",
            inc: item.CLASS,
            item_name: item.KSCHG,
            short_name: item.KSCHG,
            class_group: item.KLAGR,
            status:"ACTIVE",
            created_by:req.user.user_code,
            updated_by:req.user.user_code,
            updated_at:now,
        }));

        const uniquePayloadItemName = [
            ...new Map(
                payloadItemName.map(item => [item.inc, item])
            ).values()
        ];

        const totalBatchItemName = Math.ceil(uniquePayloadItemName.length / BATCH_SIZE);
        for (let i = 0; i < uniquePayloadItemName.length; i += BATCH_SIZE) {
            const batch = uniquePayloadItemName.slice(i, i + BATCH_SIZE);

            await models.ItemName.bulkCreate(batch, {
                transaction,
                updateOnDuplicate: [
                    'client',
                    'item_name',
                    'short_name',
                    'status',
                    'class_group',
                    'updated_by',
                    'updated_at',
                ],
                conflictAttributes: ['inc']
            });
            console.log(`batch item name: ${(i/BATCH_SIZE)+1} of ${totalBatchItemName}`);
        }

        await transaction.commit();

        // Integration Characteristic Item Name
        transaction = await sequelize.transaction();
        const uniqueItems = [
            ...new Map(
                characteristics.map(item => [
                    `${item.CLASS}-${item.IMERK}`,
                    item
                ])
            ).values()
        ];

        const payloadCharacteristicItemName = uniqueItems.map(item => {
            const sequence = Number(item.POSNR) || 0; // convert ke number

            return {
                code: `${item.CLASS}-${item.IMERK}`,
                sequence: sequence,
                sequence_shortdes: sequence,
                inc: item.CLASS,
                characteristic_code: item.IMERK,
                separator: ";",
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
                updated_at: now,
            };
        });

        const incList = [
            ...new Set(payloadCharacteristicItemName.map(i => i.inc))
        ];

        const existingInc = await models.ItemName.findAll({
            attributes: ['inc'],
            where: { inc: incList },
            raw: true
        });

        const existingIncSet = new Set(existingInc.map(i => i.inc));

        // const missingInc = incList.filter(inc => !existingIncSet.has(inc));

        const filteredPayloadCharacteristicItemName =
            payloadCharacteristicItemName.filter(item =>
                existingIncSet.has(item.inc)
            );

        const totalBatchCharItem = Math.ceil(filteredPayloadCharacteristicItemName.length / BATCH_SIZE);
        for (let i = 0; i < filteredPayloadCharacteristicItemName.length; i += BATCH_SIZE) {
            const batch = filteredPayloadCharacteristicItemName.slice(i, i + BATCH_SIZE);

            await models.CharacteristicItemName.bulkCreate(batch, {
                transaction,
                updateOnDuplicate: [
                    'sequence',
                    'sequence_shortdes',
                    'inc',
                    'characteristic_code',
                    'separator',
                    'updated_by',
                    'updated_at',
                ],
                conflictAttributes: ['code']
            });
            console.log(`batch characteristic item name: ${(i/BATCH_SIZE)+1} of ${totalBatchCharItem}`);
        }
        await transaction.commit();

        //Integration for characteristic item name value
        transaction = await sequelize.transaction();
        const resultFTPItemNameValues = await getFileFTP.getData(connection, `MD-CHARACTERISTICVALUE-${date}.csv`, authSapData);

        const itemNameValues = parseCsv(resultFTPItemNameValues);

        const payloadCharacteristicItemNameValue = itemNameValues
            .filter(item => item.ATWTB && item.ATWTB.trim() !== '')
            .map(item => ({
                cinv_code: `${item.ATINN}-${
                    item.ATWTB
                        ?.replace(/['"]/g, '')   // hapus hanya tanda petik
                        .trim()
                        .replace(/\s+/g, '_')    // spasi jadi _
                        .toUpperCase()
                }`,
                characteristic_code: item.ATINN,
                characteristic_value: item.ATWTB.trim(),
                abbreviation: item.ATWTB.trim(),
                approved: 1,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
                updated_at: now,
            }));

        const uniquePayload = [
            ...new Map(
                payloadCharacteristicItemNameValue.map(i => [i.cinv_code, i])
            ).values()
        ];

        const payloadCodes = [
            ...new Set(uniquePayload.map(i => i.characteristic_code))
        ];

        const existingCharacteristics = await models.Characteristic.findAll({
            where: {
                code: payloadCodes
            },
            attributes: ['code'],
            raw: true,
            transaction
        });

        const existingCodes = existingCharacteristics.map(i => i.code);

        // const missingCodes = payloadCodes.filter(code => !existingCodes.includes(code));

        const validCodeSet = new Set(existingCodes);

        const filteredPayloadCharacteristicItemNameValue =
            uniquePayload.filter(item =>
                validCodeSet.has(item.characteristic_code)
            );

        const totalBatchCharItemValue = Math.ceil(
            filteredPayloadCharacteristicItemNameValue.length / BATCH_SIZE
        );

        for (let i = 0; i < filteredPayloadCharacteristicItemNameValue.length; i += BATCH_SIZE) {
            const batch = filteredPayloadCharacteristicItemNameValue.slice(i, i + BATCH_SIZE);
            await models.CharacteristicItemNameValue.bulkCreate(batch, {
                transaction,
                updateOnDuplicate: [
                    'characteristic_code',
                    'characteristic_value',
                    'updated_by',
                    'updated_at',
                ],
                conflictAttributes: ['cinv_code']
            });
            console.log(`batch characteristic item name value: ${(i/BATCH_SIZE)+1} of ${totalBatchCharItemValue}`);
        }

        await transaction.commit();
        return true;
    } catch (error) {
        throw new Error(error.message);
    }
}


function parseCsv(rows){
    const headers = rows[0].split(";");

    return rows.slice(1).map(row => {
        const values = row.split(";");

        const obj = {};
        headers.forEach((header, index) => {
            obj[header] = values[index] || null;
        });

        return obj;
    });
}
