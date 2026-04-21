const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { purchasing_group: { [Op.iLike]: `%${search}%` } },
            { purchasing_group_description: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    return await pagination(models.PurchasingGroup, query, req)
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [purchasing_group, created] = await models.PurchasingGroup.upsert(
            {
                purchasing_group: payload.purchasing_group,
                purchasing_group_description: payload.purchasing_group_description,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return purchasing_group
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}