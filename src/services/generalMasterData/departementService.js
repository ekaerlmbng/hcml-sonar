const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { departement_id: { [Op.iLike]: `%${search}%` } },
            { departement_name: { [Op.iLike]: `%${search}%` } },
            { purchasing_group: { [Op.iLike]: `%${search}%` } },
            { cc_person: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
        include:[
            {
                model:models.PurchasingGroup,
                as: "purchasing_groups",
            }
        ]
    }

    return await pagination(models.Departement, query, req)
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [departement, created] = await models.Departement.upsert(
            {
                departement_id: payload.departement_id,
                departement_name: payload.departement_name,
                purchasing_group: (payload.purchasing_group) ? payload.purchasing_group : null,
                cc_person: (payload.cc_person) ? JSON.stringify(payload.cc_person) : null ,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return departement
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}