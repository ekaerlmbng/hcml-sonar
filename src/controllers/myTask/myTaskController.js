const myTaskService = require("../../services/mytask/myTaskService")
const validate = require("../../middlewares/validationMiddleware")
const { success, fail } = require("../../utils/response")

exports.listMyTask = async (req, res, next) => {
    try {
        const result = await myTaskService.listMyTask(req)
        success(res, 200, "my task retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.listMyTaskExpediting = async (req, res, next) => {
    try {
        const result = await myTaskService.listMyTaskExpediting(req)
        success(res, 200, "my task retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.listMyTaskMCR = async (req, res, next) => {
    try {
        const result = await myTaskService.listMyTaskMCR(req)
        success(res, 200, "my task retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}
