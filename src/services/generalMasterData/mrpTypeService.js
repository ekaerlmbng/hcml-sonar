const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { mrp_type: { [Op.iLike]: `%${search}%` } },
            { mrp_type_description: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.MrpType, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [mrp_type, created] = await models.MrpType.upsert(
            {
                mrp_type: payload.mrp_type,
                mrp_type_description: payload.mrp_type_description,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return mrp_type
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}