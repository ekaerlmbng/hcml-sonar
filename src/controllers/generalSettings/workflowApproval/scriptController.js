const scriptService = require("../../../services/generalSettings/workflowApproval/scriptService")
const scriptValidator = require("../../../validators/scriptValidator")
const validate = require("../../../middlewares/validationMiddleware")
const { success, fail } = require("../../../utils/response")

exports.getAllScript = async (req, res, next) => {
    try {
        const result = await scriptService.getScript(req)
        success(res, 200, "script retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getAllScriptPagination = async (req, res, next) => {
    try {
        const result = await scriptService.getScriptPagination(req)
        success(res, 200, "script retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createScript = [
    scriptValidator.createScriptValidator,
    validate,
    async (req, res, next) => {
        try {
            const mailTemplate = await scriptService.creatScript(req)
            success(res, 200, "script created successfully", mailTemplate)
        } catch (error) {
            next(error)
        }
    },
]

exports.getScript = async (req, res, next) => {
    try {
        const mailTemplate = await scriptService.getScriptByCode(
            req.params.code
        )
        success(res, 200, "script retrieved successfully", mailTemplate)
    } catch (error) {
        next(error)
    }
}

exports.updateScript = [
    scriptValidator.createScriptValidator,
    validate,
    async (req, res, next) => {
        try {
            const mailTemplate = await scriptService.updateScript(req)
            success(res, 200, "script updated successfully", mailTemplate)
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteScript = async (req, res, next) => {
    try {
        const result = await scriptService.deleteScript(req)
        success(res, 200, "script deleted successfully", result)
    } catch (error) {
        next(error)
    }
}
