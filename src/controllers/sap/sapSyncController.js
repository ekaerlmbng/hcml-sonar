const validate = require("../../middlewares/validationMiddleware")
const sapSyncService = require("../../services/sap/sapSyncService")
const {
    sapSyncValidator,
    updateSapSyncValidator,
} = require("../../validators/sapValidator")
const { success, fail } = require("../../utils/response")

exports.createSapSync = [
    sapSyncValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await sapSyncService.createSapSync(req)
            success(res, 200, "sap sync created successfully", result)
        } catch (error) {
            next(error)
        }
    },
]

exports.listSapSync = async (req, res, next) => {
    try {
        const result = await sapSyncService.listSapSync(req)
        success(res, 200, "sap sync retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getSapSync = async (req, res, next) => {
    try {
        const result = await sapSyncService.getSapSync(req.params.sap_sync)
        success(res, 200, "sap sync retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.deleteSapSync = async (req, res, next) => {
    try {
        const result = await sapSyncService.deleteSapSync(req)
        success(res, 200, "sap sync deleted successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.updateSapSync = [
    updateSapSyncValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await sapSyncService.updateSapSync(req)
            success(res, 200, "sap connection updated successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
