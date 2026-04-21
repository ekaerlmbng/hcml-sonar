const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { main_work_center: { [Op.iLike]: `%${search}%` } },
            { main_work_center_desc: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.MainWorkCenter, query, req)

    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [mainWorkCenter, created] = await models.MainWorkCenter.upsert(
            {
                object_id: payload.object_id,
                main_work_center: payload.main_work_center,
                main_work_center_desc: payload.main_work_center_desc,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return mainWorkCenter
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}