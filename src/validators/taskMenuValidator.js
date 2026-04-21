const { body } = require("express-validator")

const createTaskMenuValidator = [
    body("task_code").isString().notEmpty().withMessage("Task Code is required"),
    body("menu").isString().notEmpty().withMessage("Menu is required"),
    body("icon").isString().notEmpty().withMessage("Icon is required"),
    body("attribute").isString().notEmpty().withMessage("Attribute Type is required"),
]

const updateTaskMenuValidator = [
    body("task_code").isString().withMessage("Task Code is required"),
    body("menu").isString().withMessage("Menu is required"),
    body("icon").isString().withMessage("Icon is required"),
    body("attribute").isString().withMessage("Attribute is required"),
]

module.exports = {
    createTaskMenuValidator,
    updateTaskMenuValidator
}
