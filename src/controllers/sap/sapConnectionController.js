const validate = require("../../middlewares/validationMiddleware")
const sapConnectionService = require("../../services/sap/sapConnectionService")
const {
    sapConnectionValidator,
    updateDefaultSapConnectionValidator,
} = require("../../validators/sapValidator")
const { success, fail } = require("../../utils/response")

exports.createSapConnection = [
    sapConnectionValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await sapConnectionService.createSapConnection(req)
            success(res, 200, "sap connection created successfully", result)
        } catch (error) {
            next(error)
        }
    },
]

exports.listSapConnection = async (req, res, next) => {
    try {
        const result = await sapConnectionService.listSapConnection(req)
        success(res, 200, "sap connection retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getSapConnection = async (req, res, next) => {
    try {
        const result = await sapConnectionService.getSapConnection()
        success(res, 200, "sap connection retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.deleteSapConnection = async (req, res, next) => {
    try {
        const result = await sapConnectionService.deleteSapConnection(req)
        success(res, 200, "sap connection deleted successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.updateSapConnection = [
    sapConnectionValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await sapConnectionService.updateSapConnection(req)
            success(res, 200, "sap connection updated successfully", result)
        } catch (error) {
            next(error)
        }
    },
]

exports.updateDefaultSapConnection = [
    updateDefaultSapConnectionValidator,
    validate,
    async (req, res, next) => {
        try {
            const result =
                await sapConnectionService.updateDefaultSapConnection(req)
            success(
                res,
                200,
                "sap connection updated default successfully",
                result
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.testConnection = async (req, res, next) => {
    try {
        const result = await sapConnectionService.testConnection(req)
        success(res, 200, "Test sap connection successfully", result)
    } catch (error) {
        next(error)
    }
}
