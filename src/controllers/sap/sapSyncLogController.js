const sapSyncLogService = require("../../services/sap/sapSyncLogService")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await sapSyncLogService.list(req)
        success(res, 200, "sap sync log retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.listBySapSyncTask = async (req, res, next) => {
    try {
        const result = await sapSyncLogService.listBySapSyncTask(req)
        success(res, 200, "sap sync log retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}
