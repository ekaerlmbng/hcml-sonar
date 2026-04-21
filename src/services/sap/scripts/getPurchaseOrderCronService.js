const models = require("../../../models");
const { sequelize } = require("../../../config/database");
const transactionLogService = require("../../transactionLogService");
const otherDB = require("../../../utils/otherDB");
const moment = require("moment/moment");

function chunkArray(arr, size) {
    const result = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

exports.getPurchaseOrder = async (req) => {
    console.log('get purchase order start');

    try {
        const dataPurchaseOrder = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_po`,
            process.env.DB_MATERIAL
        );

        // Batch insert PurchaseOrder
        for (const batch of chunkArray(dataPurchaseOrder, 1000)) {
            const transaction = await sequelize.transaction();
            try{
                for (const c of batch) {
                    await models.PurchaseOrder.upsert(
                        {
                            po_number: c.po_number.slice(-9),
                            incoterms: c.incoterms,
                            po_date: moment(c.po_date).format('YYYY-MM-DD'),
                            purchasing_group: c.purchasing_group,
                            vendor_number: c.vendor_number.slice(-7),
                            created_by: '123456',
                            updated_by: '123456'
                        },
                        { transaction, req, models }
                    );
                }
                await transaction.commit();
            } catch (e) {
                await transaction.rollback();
                throw err;
            }
        }

        const dataPurchaseOrderItem = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_po_item`,
            process.env.DB_MATERIAL
        );

        // Batch insert PurchaseOrderItem
        for (const batch of chunkArray(dataPurchaseOrderItem, 1000)) {
            const transaction = await sequelize.transaction();
            try{
                for (const c of batch) {
                    await models.PurchaseOrderItem.upsert(
                        {
                            order_quantity: parseInt(c.order_quantity),
                            order_unit: c.order_unit,
                            net_order_value: c.net_order_value,
                            pr_number: c.pr_number,
                            storage_location: c.storage_location,
                            po_number: c.po_number.slice(-9),
                            item_number: c.item_number,
                            material_number: c.material_number.slice(-9),
                            short_text: c.short_text,
                            outline_agreement: c.outline_agreement,
                            po_item_code: c.po_number.slice(-9) + '-' + c.item_number,
                            still_to_be_delivered_qty: 0,
                            still_to_be_delivered_price: 0
                        },
                        { transaction, req, models }
                    );
                }
                await transaction.commit();
            } catch (e) {
                await transaction.rollback();
                throw err;
            }
        }

        const dataPurchaseOrderItemSchedule = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_po_item_schedule`,
            process.env.DB_MATERIAL
        );

        // Batch insert PurchaseOrderItemSchedule
        for (const batch of chunkArray(dataPurchaseOrderItemSchedule, 1000)) {
            const transaction = await sequelize.transaction();
            try{
                for (const c of batch) {
                    await models.PurchaseOrderItemSchedule.upsert(
                        {
                            scheduled_qty: parseInt(c.scheduled_qty),
                            po_item_code: c.po_number.slice(-9) + '-' + c.item_number,
                            delivery_date: moment(c.delivery_date).format('YYYY-MM-DD'),
                            po_item_schedule_code: c.po_number.slice(-9) + '-' + c.item_number + '-' + c.serial_number,
                            created_by: '123456',
                            updated_by: '123456'
                        },
                        { transaction, req, models }
                    );
                }
                await transaction.commit();
            } catch (e) {
                await transaction.rollback();
                throw err;
            }
        }
    } catch (error) {
        throw new Error(error.message);
    }
    console.log('get purchase order end');
};
