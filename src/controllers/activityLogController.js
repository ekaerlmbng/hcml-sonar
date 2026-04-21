const { success, fail } = require("../utils/response")
const activityLogService = require("../services/activityLogService")

exports.view = async (req, res, next) => {
    try {
        const result = await activityLogService.view(req)
        success(res, 200, "activity log retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.export = async (req, res, next) => {
    try {
        const result = await activityLogService.export(req, res)
        res.setHeader('Content-Disposition', 'attachment; filename="data.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Length', result.length);
        return res.end(result)
    } catch (error) {
        next(error)
    }
}