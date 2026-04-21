const mailTemplateService = require("../../../services/generalSettings/workflowApproval/mailTemplateService")
const mailTemplateValidator = require("../../../validators/mailTemplateValidator")
const validate = require("../../../middlewares/validationMiddleware")
const { success, fail } = require("../../../utils/response")

exports.getAllMailTemplate = async (req, res, next) => {
    try {
        const result = await mailTemplateService.getMailTemplate(req)
        success(res, 200, "mail template retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getAllMailTemplatePagination = async (req, res, next) => {
    try {
        const result = await mailTemplateService.getMailTemplatePagination(req)
        success(res, 200, "mail template retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createMailTemplate = [
    mailTemplateValidator.createMailTemplateValidator,
    validate,
    async (req, res, next) => {
        try {
            const mailTemplate = await mailTemplateService.createMailTemplate(
                req
            )
            success(
                res,
                200,
                "mail template created successfully",
                mailTemplate
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.getMailTemplate = async (req, res, next) => {
    try {
        const mailTemplate = await mailTemplateService.getMailTemplateByCode(
            req.params.code
        )
        success(res, 200, "mail template retrieved successfully", mailTemplate)
    } catch (error) {
        next(error)
    }
}

exports.updateMailTemplate = [
    mailTemplateValidator.createMailTemplateValidator,
    validate,
    async (req, res, next) => {
        try {
            const mailTemplate = await mailTemplateService.updateMailTemplate(
                req
            )
            success(
                res,
                200,
                "mail template updated successfully",
                mailTemplate
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteMailTemplate = async (req, res, next) => {
    try {
        const result = await mailTemplateService.deleteMailTemplate(req)
        success(res, 200, "mail template deleted successfully", result)
    } catch (error) {
        next(error)
    }
}
