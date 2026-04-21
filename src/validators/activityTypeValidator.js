const { body } = require("express-validator")

const activityTypeValidator = [
    body("activity_type").isString().withMessage("Activity Type is required"),
    body("activity_type_description").isString().withMessage("Activity Type Description is required"),
]

module.exports = {
    activityTypeValidator
}