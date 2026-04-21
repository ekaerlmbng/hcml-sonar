const models = require("../models")
const { Op } = require("sequelize")
const pagination = require("../utils/pagination")
const { sequelize } = require("../config/database")
const xlsx = require("xlsx")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { user_code: { [Op.iLike]: `%${search}%` } },
            { method: { [Op.iLike]: `%${search}%` } },
            { url: { [Op.iLike]: `%${search}%` } },
            { ip_address: { [Op.iLike]: `%${search}%` } },
            { user_agent: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.ActivityLog, query, req)

    return data
}

exports.create = async (req) => {
    const transaction = await sequelize.transaction()
    try {
        const protocol = req.headers["x-forwarded-proto"] || "http" // For proxy support
        const host = req.headers.host
        const url = req.originalUrl
        const fullUrl = `${protocol}://${host}${url}`

        const data = {
            user_code: req.user.user_code,
            method: req.method,
            url: fullUrl,
            ip_address: req.ip,
            user_agent: req.get("User-Agent"),
        }
        await models.ActivityLog.create(data, { transaction })
        await transaction.commit()
        return true
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.export = async (req, res) => {
    const activityLog = await models.ActivityLog.findAll()
    const data = activityLog.map((activity) => activity.toJSON())

    const worksheet = xlsx.utils.json_to_sheet(data)
    const workbook = xlsx.utils.book_new()

    xlsx.utils.book_append_sheet(workbook, worksheet, "Sheet1")

    return xlsx.write(workbook, { bookType: "xlsx", type: "buffer" })
}
