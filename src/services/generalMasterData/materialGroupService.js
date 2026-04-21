const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.get = async (req) => {
    const { code, description, search } = req.query
    const whereClause = {}

    if (code || description) {
        whereClause[Op.or] = [
            { code: { [Op.iLike]: `%${code}%` } },
            { description: { [Op.iLike]: `%${description}%` } }
        ]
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

    const data = await pagination(models.MaterialGroup, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [materialGroup, created] = await models.MaterialGroup.upsert(
            {
                code: payload.code,
                description: payload.description,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return materialGroup
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
