const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { user_code: { [Op.iLike]: `%${search}%` } },
            { area: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Recipient, query, req)

    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()
    let recipient = {}
    try {
        if(!payload.id){
            recipient = await models.Recipient.create(
                {
                    user_code: payload.user_code,
                    area: payload.area,
                    created_by: req.user.user_code,
                    updated_by: req.user.user_code,
                },
                { transaction, req, models }
            )
            await transaction.commit()
        } else {
            const [updated, [updateRecipient]] = await models.Recipient.update(
                {
                    user_code: payload.user_code,
                    area: payload.area,
                    updated_by: req.user.user_code,
                },
                {
                    where: { id: payload.id },
                    returning: true,
                    transaction,
                    individualHooks: true,
                    req,
                    recipient: payload,
                    models,
                }
            )
            await transaction.commit()
            recipient = updateRecipient
        }
        return recipient
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}