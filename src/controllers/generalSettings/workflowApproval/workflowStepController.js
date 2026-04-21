const workflowStepService = require("../../../services/generalSettings/workflowApproval/workflowStepService")
const workflowValidator = require("../../../validators/workflowValidator")
const validate = require("../../../middlewares/validationMiddleware")
const { success, fail } = require("../../../utils/response")

exports.createWorkflowConditionStep = [
    workflowValidator.createWorkflowStepValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflowStep =
                await workflowStepService.createWorkflowConditionStep(req)
            success(
                res,
                200,
                "Workflow step created successfully",
                workflowStep
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.listWorkflowConditionStep = async (req, res, next) => {
    try {
        const result = await workflowStepService.listWorkflowConditionStep(req)
        success(res, 200, "workflow step retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getWorkflowConditionStep = async (req, res, next) => {
    try {
        const workflowStep = await workflowStepService.getWorkflowConditionStep(
            req.params.wfc_code,
            req.params.wf_step_code
        )

        success(res, 200, "workflow step retrieved successfully", workflowStep)
    } catch (error) {
        next(error)
    }
}

exports.updateWorkflowConditionStep = [
    workflowValidator.createWorkflowStepValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflowStep =
                await workflowStepService.updateWorkflowConditionStep(req)
            success(
                res,
                200,
                "Workflow step updated successfully",
                workflowStep
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteWorkflowConditionStep = async (req, res, next) => {
    try {
        const result = await workflowStepService.deleteWorkflowConditionStep(
            req
        )
        success(res, 200, result.message, null)
    } catch (error) {
        next(error)
    }
}

exports.copyWorkflowConditionStep = [
    workflowValidator.copyWorkflowStepValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflowStep =
                await workflowStepService.copyWorkflowConditionStep(req)
            success(res, 200, "Workflow step copied successfully", workflowStep)
        } catch (error) {
            next(error)
        }
    },
]
