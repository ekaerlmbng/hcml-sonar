const workflowService = require("../../../services/generalSettings/workflowApproval/workflowService")
const workflowValidator = require("../../../validators/workflowValidator")
const validate = require("../../../middlewares/validationMiddleware")
const { success, fail } = require("../../../utils/response")

exports.getAllWorkflow = async (req, res, next) => {
    try {
        const result = await workflowService.getWorkflow(req)
        success(res, 200, "workflow retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getAllWorkflowPagination = async (req, res, next) => {
    try {
        const result = await workflowService.getWorkflowPagination(req)
        success(res, 200, "workflow retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createWorkflow = [
    workflowValidator.createWorkflowValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflow = await workflowService.createWorkflow(req)
            success(res, 200, "Workflow created successfully", workflow)
        } catch (error) {
            next(error)
        }
    },
]

exports.getWorkflow = async (req, res, next) => {
    try {
        const workflow = await workflowService.getWorkflowByCode(
            req.params.code
        )
        success(res, 200, "workflow retrieved successfully", workflow)
    } catch (error) {
        next(error)
    }
}

exports.updateWorkflow = [
    workflowValidator.updateWorkflowValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflow = await workflowService.updateWorkflow(req)
            success(res, 200, "Workflow updated successfully", workflow)
        } catch (error) {
            next(error)
        }
    },
]

exports.changeStatusWorkflow = [
    workflowValidator.changeStatusWorkflowValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflow = await workflowService.changeStatusWorkflow(req)
            success(res, 200, "Workflow changed status successfully", workflow)
        } catch (error) {
            next(error)
        }
    },
]

exports.createWorkflowCondition = [
    workflowValidator.createWorkflowConditionValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflowCondition =
                await workflowService.createWorkflowCondition(req)
            success(
                res,
                200,
                "Workflow condition created successfully",
                workflowCondition
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.listWorkflowCondition = async (req, res, next) => {
    try {
        const result = await workflowService.listWorkflowCondition(req)
        success(res, 200, "workflow condition retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getWorkflowCondition = async (req, res, next) => {
    try {
        const workflow = await workflowService.getWorkflowCondition(
            req.params.code,
            req.params.wfc_code
        )
        success(res, 200, "workflow retrieved successfully", workflow)
    } catch (error) {
        next(error)
    }
}

exports.updateWorkflowCondition = [
    workflowValidator.createWorkflowConditionValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflowCondition =
                await workflowService.updateWorkflowCondition(req)
            success(
                res,
                200,
                "Workflow condition updated successfully",
                workflowCondition
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteWorkflowCondition = async (req, res, next) => {
    try {
        const result = await workflowService.deleteWorkflowCondition(req)
        success(res, 200, result.message, null)
    } catch (error) {
        next(error)
    }
}

exports.copyWorkflowCondition = [
    workflowValidator.createWorkflowConditionValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflowCondition =
                await workflowService.copyWorkflowCondition(req)
            success(
                res,
                200,
                "Workflow condition copied successfully",
                workflowCondition
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.createWorkflowConditionParam = [
    workflowValidator.createWorkflowConditionParamValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflowCondition =
                await workflowService.createWorkflowConditionParam(req)
            success(
                res,
                200,
                "Workflow condition param created successfully",
                workflowCondition
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.listWorkflowConditionParam = async (req, res, next) => {
    try {
        const result = await workflowService.listWorkflowConditionParam(req)
        success(
            res,
            200,
            "workflow condition param retrieved successfully",
            result
        )
    } catch (error) {
        next(error)
    }
}

exports.getWorkflowConditionParam = async (req, res, next) => {
    try {
        const workflow = await workflowService.getWorkflowConditionParam(
            req.params.wfc_code,
            req.params.wfcp_code
        )
        success(res, 200, "workflow retrieved successfully", workflow)
    } catch (error) {
        next(error)
    }
}

exports.updateWorkflowConditionParam = [
    workflowValidator.createWorkflowConditionParamValidator,
    validate,
    async (req, res, next) => {
        try {
            const workflowCondition =
                await workflowService.updateWorkflowConditionParam(req)
            success(
                res,
                200,
                "Workflow condition param updated successfully",
                workflowCondition
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteWorkflowConditionParam = async (req, res, next) => {
    try {
        const result = await workflowService.deleteWorkflowConditionParam(req)
        success(res, 200, result.message, null)
    } catch (error) {
        next(error)
    }
}
