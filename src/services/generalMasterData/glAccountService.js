const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { gl_account_number: { [Op.iLike]: `%${search}%` } },
            { gl_account_description: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.GlAccount, query, req)

    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [glAccount, created] = await models.GlAccount.upsert(
            {
                gl_account_number: payload.gl_account_number,
                gl_account_description: payload.gl_account_description,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return glAccount
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}