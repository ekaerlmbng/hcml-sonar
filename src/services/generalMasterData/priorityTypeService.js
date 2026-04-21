const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { priority_type: { [Op.iLike]: `%${search}%` } },
            { priority_type_description: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.PriorityType, query, req)

    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [priorityType, created] = await models.PriorityType.upsert(
            {
                priority_type: payload.priority_type,
                priority_type_description: payload.priority_type_description,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return priorityType
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}