const validate = require("../../middlewares/validationMiddleware")
const sapSyncParamMappingService = require("../../services/sap/sapSyncParamMappingService")
const {
    sapSyncParamMappingValidator,
} = require("../../validators/sapValidator")
const { success, fail } = require("../../utils/response")

exports.createSapSyncParamMapping = [
    sapSyncParamMappingValidator,
    validate,
    async (req, res, next) => {
        try {
            const result =
                await sapSyncParamMappingService.createSapSyncParamMapping(req)
            success(
                res,
                200,
                "sap sync param mapping created successfully",
                result
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.listSapSyncParamMapping = async (req, res, next) => {
    try {
        const result = await sapSyncParamMappingService.listSapSyncParamMapping(
            req
        )
        success(
            res,
            200,
            "sap sync param mapping retrieved successfully",
            result
        )
    } catch (error) {
        next(error)
    }
}

exports.getSapSyncParamMapping = async (req, res, next) => {
    try {
        const result = await sapSyncParamMappingService.getSapSyncParamMapping(
            req.params.sap_sync,
            req.params.sap_sync_param,
            req.params.id
        )
        success(
            res,
            200,
            "sap sync param mapping retrieved successfully",
            result
        )
    } catch (error) {
        next(error)
    }
}

exports.deleteSapSyncParamMapping = async (req, res, next) => {
    try {
        const result =
            await sapSyncParamMappingService.deleteSapSyncParamMapping(req)
        success(res, 200, "sap sync param mapping deleted successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.updateSapSyncParamMapping = [
    sapSyncParamMappingValidator,
    validate,
    async (req, res, next) => {
        try {
            const result =
                await sapSyncParamMappingService.updateSapSyncParamMapping(req)
            success(
                res,
                200,
                "sap sync param mapping updated successfully",
                result
            )
        } catch (error) {
            next(error)
        }
    },
]
