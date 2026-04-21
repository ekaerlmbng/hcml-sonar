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
            { activity_type: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.OrderTypeActivityType, query, req)

    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()
    try {
        const [orderTypeActivityType, created] = await models.OrderTypeActivityType.upsert(
            {
                order_type_activity_type: payload.order_type_activity_type,
                order_type: payload.order_type,
                activity_type: payload.activity_type,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return orderTypeActivityType
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}