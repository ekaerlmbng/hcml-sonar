const { body } = require("express-validator")

exports.createWorkflowValidator = [
    body("workflow_type")
        .trim()
        .notEmpty()
        .withMessage("Workflow Type is required"),
    body("source_type")
        .trim()
        .notEmpty()
        .withMessage("Source Type is required"),
    body("source").trim().notEmpty().withMessage("Source is required"),
    body("status")
        .isInt({ min: 0, max: 1 })
        .withMessage("Status must be either 0 or 1"),
]

exports.updateWorkflowValidator = [
    body("workflow_type")
        .trim()
        .notEmpty()
        .withMessage("Workflow Type is required"),
    body("source_type")
        .trim()
        .notEmpty()
        .withMessage("Source Type is required"),
    body("source").trim().notEmpty().withMessage("Source is required"),
]

exports.changeStatusWorkflowValidator = [
    body("status")
        .isInt({ min: 0, max: 1 })
        .withMessage("Status must be either 0 or 1"),
]

exports.createWorkflowConditionValidator = [
    body("condition").trim().notEmpty().withMessage("Condition is required"),
]

exports.createWorkflowConditionParamValidator = [
    body("condition_params")
        .isArray()
        .withMessage("Condition param must be an array")
        .custom((conditionParams) => {
            if (conditionParams === null) {
                return true
            }

            conditionParams.forEach((param, index) => {
                if (!param.param || typeof param.param !== "string") {
                    throw new Error(
                        `'param' is required and must be a string for item at index ${index}`
                    )
                }

                if (param.values !== null && !Array.isArray(param.values)) {
                    throw new Error(
                        `'values' must be an array or null for param at index ${index}`
                    )
                }

                if (param.values) {
                    param.values.forEach((item, valueIndex) => {
                        if (
                            !item.operation ||
                            typeof item.operation !== "string"
                        ) {
                            throw new Error(
                                `'operation' is required and must be a string in values array at index ${valueIndex} for param at index ${index}`
                            )
                        }
                        if (!item.from || typeof item.from !== "string") {
                            throw new Error(
                                `'from' is required and must be a string in values array at index ${valueIndex} for param at index ${index}`
                            )
                        }
                    })
                }
            })

            return true
        }),
]

exports.createWorkflowStepValidator = [
    body("action").trim().notEmpty().withMessage("Action is required"),
    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description is required"),
    body("action_value")
        .not()
        .isEmpty()
        .withMessage("Action value cannot be null")
        .isObject()
        .withMessage("Action value must be an object"),
]

exports.copyWorkflowStepValidator = [
    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description is required"),
]

exports.updateWorkflowDiagram = [
    body("nodes")
        .not()
        .isEmpty()
        .withMessage("Nodes value cannot be null")
        .isArray()
        .withMessage("Nodes value must be an array"),
    body("edges")
        .optional()
        .isArray()
        .withMessage("Edges value must be an array"),
]
