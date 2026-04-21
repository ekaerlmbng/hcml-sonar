const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.get = async (req) => {
    const { code, description, created_by, updated_by, search } = req.query
    const whereClause = {}

    if (code) {
        whereClause.code = { [Op.iLike]: `%${code}%` }
    }

    if (description) {
        whereClause.description = { [Op.iLike]: `%${description}%` }
    }

    if (created_by) {
        whereClause.created_by = { [Op.iLike]: `%${created_by}%` }
    }

    if (updated_by) {
        whereClause.updated_by = { [Op.iLike]: `%${updated_by}%` }
    }

    if(search){
        whereClause[Op.or] = [
            { code: { [Op.iLike]: `%${search}%` } },
            { description: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.MaterialType, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [materialType, created] = await models.MaterialType.upsert(
            {
                code: payload.code,
                description: payload.description,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()
        return materialType
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
