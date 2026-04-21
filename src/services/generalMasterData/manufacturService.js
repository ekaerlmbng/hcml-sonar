const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { manufacture_code: { [Op.iLike]: `%${search}%` } },
            { manufacture_name: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Manufactur, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [manufactur, created] = await models.Manufactur.upsert(
            {
                manufacture_code: payload.manufacture_code,
                manufacture_name: payload.manufacture_name,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return manufactur
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.createOrUpdateBulk = async (req, rows) => {
    const transaction = await sequelize.transaction()

    try {
        const userCode = req.user.user_code

        const payload = rows.map(r => ({
            manufacture_code: r.manufacture_code,
            manufacture_name: r.manufacture_name,
            created_by: userCode,
            updated_by: userCode
        }))

        await models.Manufactur.bulkCreate(payload, {
            updateOnDuplicate: [
                "manufacture_name",
                "updated_by",
                "updatedAt"
            ],
            conflictAttributes: ['manufacture_code'],
            transaction,
            hooks: false,
            individualHooks: false
        })

        await transaction.commit()
        return payload.length
    } catch (err) {
        await transaction.rollback()
        throw err
    }
}
