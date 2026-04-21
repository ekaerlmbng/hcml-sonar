const notificationTemplateService = require("../../../services/generalSettings/workflowApproval/notificationTemplateService")
const notificationTemplateValidator = require("../../../validators/notificationTemplateValidator")
const validate = require("../../../middlewares/validationMiddleware")
const { success, fail } = require("../../../utils/response")

exports.createNotificationTemplate = [
    notificationTemplateValidator.createNotificationTemplateValidator,
    validate,
    async (req, res, next) => {
        try {
            const notificationTemplate =
                await notificationTemplateService.createNotificationTemplate(
                    req
                )
            success(
                res,
                200,
                "notification template created successfully",
                notificationTemplate
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.listNotificationTemplate = async (req, res, next) => {
    try {
        const result =
            await notificationTemplateService.listNotificationTemplate(req)
        success(
            res,
            200,
            "notification template retrieved successfully",
            result
        )
    } catch (error) {
        next(error)
    }
}

exports.getNotificationTemplate = async (req, res, next) => {
    try {
        const notificationTemplate =
            await notificationTemplateService.getNotificationTemplate(
                req.params.code
            )
        success(
            res,
            200,
            "notification template retrieved successfully",
            notificationTemplate
        )
    } catch (error) {
        next(error)
    }
}

exports.updateNotificationTemplate = [
    notificationTemplateValidator.createNotificationTemplateValidator,
    validate,
    async (req, res, next) => {
        try {
            const notificationTemplate =
                await notificationTemplateService.updateNotificationTemplate(
                    req
                )
            success(
                res,
                200,
                "notification template updated successfully",
                notificationTemplate
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteNotificationTemplate = async (req, res, next) => {
    try {
        const result =
            await notificationTemplateService.deleteNotificationTemplate(req)
        success(res, 200, "notification template deleted successfully", result)
    } catch (error) {
        next(error)
    }
}
