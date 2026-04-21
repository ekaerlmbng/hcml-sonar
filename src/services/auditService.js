const { Op, where } = require("sequelize")
const pagination = require("../utils/pagination")
const xlsx = require("xlsx")

exports.createAudit = async (req, data, m) => {
    await m.Audit.create(
        {
            user_code: req.user ? req.user.user_code : '123456',
            action: data.action,
            model: data.model,
            model_id: data.model_id,
            old_values: data.old_values,
            new_values: data.new_values,
            url: req.protocol + "://" + req.get("host") + req.originalUrl,
            ip_address:
                req.headers["x-forwarded-for"] || req.connection.remoteAddress,
            user_agent: req.headers["user-agent"],
        },
        {
            transaction: data.transaction,
        }
    )
}

exports.view = async (req) => {
    const models = require("../models")
    const { user_code, action, model, model_id, url, ip_address, user_agent } =
        req.query
    const whereClause = {}
    
    if (user_code) {
        whereClause.user_code = { [Op.iLike]: `%${user_code}%` }
    }
    if (action) {
        whereClause.action = { [Op.iLike]: `%${action}%` }
    }
    if (model) {
        whereClause.model = { [Op.iLike]: `%${model}%` }
    }
    if (model_id) {
        whereClause.model_id = model_id
    }
    if (url) {
        whereClause.url = { [Op.iLike]: `%${url}%` }
    }
    if (ip_address) {
        whereClause.ip_address = { [Op.iLike]: `%${ip_address}%` }
    }
    if (user_agent) {
        whereClause.user_agent = { [Op.iLike]: `%${user_agent}%` }
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Audit, query, req)

    return data
}

exports.export = async (req, res) => {
    const models = require("../models")

    const audits = await models.Audit.findAll()
    const data = audits.map((audit) => audit.toJSON())

    const worksheet = xlsx.utils.json_to_sheet(data)
    const workbook = xlsx.utils.book_new()

    xlsx.utils.book_append_sheet(workbook, worksheet, "Sheet1")

    return xlsx.write(workbook, { bookType: "xlsx", type: "buffer" })
}

exports.createAuditBulk = async (req, dataArray, m, options = {}) => {
    if (!dataArray || dataArray.length === 0) return;

    const commonData = {
        user_code: req.user ? req.user.user_code : '123456',
        url: req.protocol + "://" + req.get("host") + req.originalUrl,
        ip_address:
            req.headers["x-forwarded-for"] || req.connection?.remoteAddress,
        user_agent: req.headers["user-agent"],
        created_at: new Date(),
        updated_at: new Date(),
    }

    const payload = dataArray.map(data => ({
        ...commonData,
        action: data.action,
        model: data.model,
        model_id: data.model_id,
        old_values: data.old_values,
        new_values: data.new_values,
    }))

    return await m.Audit.bulkCreate(payload,
        {
            transaction: options.transaction,
        }
    )
}