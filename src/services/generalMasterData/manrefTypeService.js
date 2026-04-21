const models = require("../../models")
const pagination = require("../../utils/pagination")
const {Op} = require("sequelize");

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

    return await pagination(models.ManrefType, query, req)
}