const { success, fail } = require("../utils/response")
const auditService = require("../services/auditService")

exports.view = async (req, res, next) => {
    try {
        const result = await auditService.view(req).then(function (e) {
            e.data.forEach((audit) => {
                try {
                    audit.dataValues.old_values = JSON.parse(
                        audit.dataValues.old_values
                    )
                    audit.dataValues.new_values = JSON.parse(
                        audit.dataValues.new_values
                    )
                } catch (error) {
                    fail(res, 404, "Error parsing old value and new value")
                }
            })
            return e
        })
        success(res, 200, "audit retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.export = async (req, res, next) => {
    try {
        const result = await auditService.export(req, res)
        res.setHeader(
            "Content-Disposition",
            'attachment; filename="audit.xlsx"'
        )
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        res.setHeader("Content-Length", result.length)
        return res.end(result)
    } catch (error) {
        next(error)
    }
}
