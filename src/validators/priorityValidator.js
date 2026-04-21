const { body } = require("express-validator")

const priorityValidator = [
    body("priority_type_priority").isString().withMessage("Priority Type Priority is required"),
    body("priority_type").isString().withMessage("Priority Type is required"),
    body("priority").isString().withMessage("Priority is required"),
]

module.exports = {
    priorityValidator
}