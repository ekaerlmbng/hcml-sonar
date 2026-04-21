const { body } = require("express-validator")

const priorityTypeValidator = [
    body("priority_type").isString().withMessage("Priority Type is required"),
    body("priority_type_description").isString().withMessage("Priority Type Description is required"),
]

module.exports = {
    priorityTypeValidator
}