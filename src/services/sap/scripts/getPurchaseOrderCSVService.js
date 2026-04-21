const models = require("../../../models");
const { sequelize } = require("../../../config/database");
const transactionLogService = require("../../transactionLogService");
const otherDB = require("../../../utils/otherDB");
const moment = require("moment/moment");
const formattedDate = require("../../../utils/formatedDate");
const sapConnection = require("../sapConnectionService");
const getFileFTP = require("../../../utils/getFileFTP");

function chunkArray(arr, size) {
    const result = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

exports.getPurchaseOrder = async (req, authSapData= {username: "", password: ""}) => {
    const date = await formattedDate.getDate()

    try {
        const connection = await sapConnection.getSapConnection('FTP-HCML-DEV');

        // Integration for PO Header
        const resultFTPPOHeader = await getFileFTP.getData(connection, `MM-MATERIALPOHEADER-${date}.csv`, authSapData);
        const dataPurchaseOrder = parsePipeCSV(resultFTPPOHeader);

        const allRecordsPO = dataPurchaseOrder.map(c => ({
            po_number: c.PO_NUMBER,
            incoterms: c.INCOTERMS1 || c.INCOTERMS2,
            po_date: moment(c.DOC_DATE, 'DD.MM.YYYY').format('YYYY-MM-DD'),
            purchasing_group: c.PUR_GROUP,
            vendor_number: c.VENDOR,
            created_by: req.user.user_code,
            updated_by: req.user.user_code
        }));

        const batchesPO = chunkArray(allRecordsPO, 1000);
        const totalBatchPO = batchesPO.length;

        for (let i = 0; i < totalBatchPO; i++) {
            const batch = batchesPO[i];

            console.log(`Processing batch ${i + 1} of ${totalBatchPO} (size: ${batch.length})`);

            const transaction = await sequelize.transaction();
            await models.PurchaseOrder.bulkCreate(batch, {
                transaction,
                updateOnDuplicate: [
                    "incoterms",
                    "po_date",
                    "purchasing_group",
                    "vendor_number",
                    "updated_by"
                ],
                conflictAttributes: ["po_number"]
            });

            await transaction.commit();
            console.log(`✅ Batch ${i + 1} committed`);
        }

        // Integration for PO Item
        const resultFTPPOItem = await getFileFTP.getData(connection, `MM-MATERIALPOITEM-${date}.csv`, authSapData);
        const dataPurchaseOrderItem = parsePipeCSV(resultFTPPOItem);

        const allRecordsPOItem = dataPurchaseOrderItem.map(c => ({
            order_quantity: parseInt(c.QUANTITY),
            order_unit: c.UNIT,
            net_order_value: parseFloat(
                String(c.NET_VALUE || '0').replace(/,/g, '')
            ),
            pr_number: c.PREQ_NO,
            storage_location: c.STORE_LOC,
            po_number: c.PO_NUMBER,
            item_number: c.PO_ITEM,
            material_number: c.MATERIAL,
            short_text: c.SHORT_TEXT,
            outline_agreement: c.AGREEMENT,
            po_item_code: `${c.PO_NUMBER}-${c.PO_ITEM}`,
            still_to_be_delivered_qty: 0,
            still_to_be_delivered_price: 0,
            created_by: req.user.user_code,
            updated_by: req.user.user_code
        }));

        const batchesPOItem = chunkArray(allRecordsPOItem, 1000);
        const totalBatchPOItem = batchesPOItem.length;

        for (let i = 0; i < totalBatchPOItem; i++) {
            const batch = batchesPOItem[i];

            console.log(`Processing PO Item batch ${i + 1} of ${totalBatchPOItem} (size: ${batch.length})`);

            const transaction = await sequelize.transaction();

            await models.PurchaseOrderItem.bulkCreate(batch, {
                transaction,
                updateOnDuplicate: [
                    "order_quantity",
                    "order_unit",
                    "net_order_value",
                    "pr_number",
                    "storage_location",
                    "material_number",
                    "short_text",
                    "outline_agreement",
                    "still_to_be_delivered_qty",
                    "still_to_be_delivered_price",
                    "updated_by"
                ],
                conflictAttributes: ["po_item_code"]
            });

            await transaction.commit();
            console.log(`✅ PO Item batch ${i + 1} committed`);
        }

        // Integration for PO Item Schedule
        const resultFTPPOItemSchedule = await getFileFTP.getData(connection, `MM-MATERIALPOITEMSCHED-${date}.csv`, authSapData);
        const dataPurchaseOrderItemSchedule = parsePipeCSV(resultFTPPOItemSchedule);

        const allRecordsPOItemSchedule = dataPurchaseOrderItemSchedule.map(c => ({
            scheduled_qty: parseInt(c.MENGE),
            po_item_code: `${c.PO_NUMBER}-${c.PO_ITEM}`,
            delivery_date: moment(c.DELIV_DATE, 'DD.MM.YYYY').format('YYYY-MM-DD'),
            po_item_schedule_code: `${c.PO_NUMBER}-${c.PO_ITEM}-${c.SERIAL_NO}`,
            created_by: req.user.user_code,
            updated_by: req.user.user_code
        }));

        const batchesPOItemSchedule = chunkArray(allRecordsPOItemSchedule, 1000);
        const totalBatchPOItemSchedule = batchesPOItemSchedule.length;

        for (let i = 0; i < totalBatchPOItemSchedule; i++) {
            const batch = batchesPOItemSchedule[i];

            const percent = (((i + 1) / totalBatchPOItemSchedule) * 100).toFixed(2);
            console.log(`Processing PO Item Schedule batch ${i + 1}/${totalBatchPOItemSchedule} (${percent}%) - size: ${batch.length}`);

            const transaction = await sequelize.transaction();
            await models.PurchaseOrderItemSchedule.bulkCreate(batch, {
                transaction,
                updateOnDuplicate: [
                    "scheduled_qty",
                    "delivery_date",
                    "updated_by"
                ],
                conflictAttributes: ["po_item_schedule_code"]
            });

            await transaction.commit();
            console.log(`✅ PO Item Schedule batch ${i + 1} committed`);
        }
    } catch (error) {
        throw new Error(error.message);
    }
};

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
