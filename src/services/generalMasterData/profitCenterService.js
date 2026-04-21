const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.get = async (req) => {
    const { search } = req.query
    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { code: { [Op.iLike]: `%${search}%` } },
            { description: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    return await pagination(models.ProfitCenter, query, req)
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [profitCenter, created] = await models.ProfitCenter.upsert(
            {
                client: user.client ?? 'HCML',
                code: payload.code,
                description: payload.description,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return profitCenter
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
