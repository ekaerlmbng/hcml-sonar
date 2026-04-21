const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const xlsx = require("xlsx")
const moment = require("moment")
const purchaseOrderItemService = require("../../services/expediting/purchaseOrderItemService")

exports.createOrUpdate = async (req) => {
    const {
        po_item_schedule_code,
        po_item_code,
        delivery_date,
        scheduled_qty
    } = req.body

    const transaction = await sequelize.transaction()
    try {
        const [purchaseOrderItemSchedule, created] = await models.PurchaseOrderItemSchedule.upsert(
            {
                po_item_schedule_code: po_item_schedule_code,
                po_item_code: po_item_code,
                delivery_date: delivery_date,
                scheduled_qty: Number(scheduled_qty),
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )
        await transaction.commit()
        return purchaseOrderItemSchedule
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.list = async (req) => {
    const { search } = req.query
    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { po_item_schedule_code: { [Op.iLike]: `%${search}%` } },
            { po_number: { [Op.iLike]: `%${search}%` } },
            { item_number: { [Op.iLike]: `%${search}%` } },
            { delivery_date: { [Op.iLike]: `%${search}%` } },
            { scheduled_qty: { [Op.iLike]: `%${search}%` } },
        ]
    }


    const query = {
        where: whereClause,
    }

    return await pagination(models.PurchaseOrderItemSchedule, query, req)
}