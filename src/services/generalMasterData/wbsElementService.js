const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { wbs_element: { [Op.iLike]: `%${search}%` } },
            { wbs_element_pos: { [Op.iLike]: `%${search}%` } },
            { wbs_element_desc: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.WbsElement, query, req)

    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [glAccount, created] = await models.WbsElement.upsert(
            {
                wbs_element: payload.wbs_element,
                wbs_element_pos: payload.wbs_element_pos,
                wbs_element_desc: payload.wbs_element_desc,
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