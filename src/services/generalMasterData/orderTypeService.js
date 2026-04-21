const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { order_type: { [Op.iLike]: `%${search}%` } },
            { order_type_description: { [Op.iLike]: `%${search}%` } },
            { priority_type: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.OrderType, query, req)

    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [orderType, created] = await models.OrderType.upsert(
            {
                order_type: payload.order_type,
                order_type_description: payload.order_type_description,
                priority_type: payload.priority_type,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return orderType
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}