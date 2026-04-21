const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search, priority_type } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { priority_type: { [Op.iLike]: `%${search}%` } },
            { priority: { [Op.iLike]: `%${search}%` } },
        ]
    }

    if (priority_type) {
        whereClause.priority_type = priority_type
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Priority, query, req)

    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [priority, created] = await models.Priority.upsert(
            {
                priority_type_priority: payload.priority_type_priority,
                priority_type: payload.priority_type,
                priority: payload.priority,
                priority_description: payload.priority_description ?? null,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return priority
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
