const validate = require("../../middlewares/validationMiddleware")
const sapSyncParamService = require("../../services/sap/sapSyncParamService")
const {
    sapSyncParamValidator,
    updateSapSyncParamValidator,
} = require("../../validators/sapValidator")
const { success, fail } = require("../../utils/response")

exports.createSapSyncParam = [
    sapSyncParamValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await sapSyncParamService.createSapSyncParam(req)
            success(res, 200, "sap sync param created successfully", result)
        } catch (error) {
            next(error)
        }
    },
]

exports.listSapSyncParam = async (req, res, next) => {
    try {
        const result = await sapSyncParamService.listSapSyncParam(req)
        success(res, 200, "sap sync param retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getSapSyncParam = async (req, res, next) => {
    try {
        const result = await sapSyncParamService.getSapSyncParam(
            req.params.sap_sync,
            req.params.sap_sync_param
        )
        success(res, 200, "sap sync param retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.deleteSapSyncParam = async (req, res, next) => {
    try {
        const result = await sapSyncParamService.deleteSapSyncParam(req)
        success(res, 200, "sap sync param deleted successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.updateSapSyncParam = [
    updateSapSyncParamValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await sapSyncParamService.updateSapSyncParam(req)
            success(res, 200, "sap sync param updated successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
