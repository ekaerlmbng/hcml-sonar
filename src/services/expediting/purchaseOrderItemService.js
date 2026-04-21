const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.createOrUpdate = async (req) => {
    const payload = req.body

    const transaction = await sequelize.transaction()
    try {
        const [purchaseOrderItem, created] = await models.PurchaseOrderItem.upsert(
            {
                po_item_code: payload.po_item_code,
                po_number: payload.po_number.slice(-9),
                item_number: payload.item_number,
                material_number: payload.material_number.slice(-9),
                short_text: payload.short_text,
                outline_aggrement: payload.outline_aggrement,
                order_quantity: payload.order_quantity ? Number(payload.order_quantity) : 0,
                order_unit: payload.order_unit,
                delivery_date: payload.delivery_date,
                storage_location: payload.storage_location,
                net_order_value: payload.net_order_value,
                still_to_be_delivered_qty: payload.still_to_be_delivered_qty ? Number(payload.still_to_be_delivered_qty) : 0,
                still_to_be_delivered_price: payload.still_to_be_delivered_price ? payload.still_to_be_delivered_price : 0,
                pr_number: payload.pr_number
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return purchaseOrderItem
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}