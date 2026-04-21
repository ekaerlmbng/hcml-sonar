const validate = require("../../middlewares/validationMiddleware")
const sapSyncTaskService = require("../../services/sap/sapSyncTaskService")
const {
    sapSyncTaskValidator,
} = require("../../validators/sapSyncTaskValidator")
const { success, fail } = require("../../utils/response")

exports.create = [
    sapSyncTaskValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await sapSyncTaskService.create(req)
            success(res, 200, "sap sync task created successfully", result)
        } catch (error) {
            next(error)
        }
    },
]

exports.list = async (req, res, next) => {
    try {
        const result = await sapSyncTaskService.list(req)
        success(res, 200, "sap sync task retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.synchron = async (req, res, next) => {
    const authSapData = {
        username: req.body.username,
        password: req.body.password,
    }

    try {
        const result = await sapSyncTaskService.synchron(req, authSapData)
        success(res, 200, "Synchron success", result)
    } catch (error) {
        next(error)
    }
}

exports.resynchron = async (req, res, next) => {
    const authSapData = {
        username: req.body.username,
        password: req.body.password,
    }

    try {
        const result = await sapSyncTaskService.resynchron(req, authSapData)
        success(res, 200, "Re-synschron success", result)
    } catch (error) {
        next(error)
    }
}
