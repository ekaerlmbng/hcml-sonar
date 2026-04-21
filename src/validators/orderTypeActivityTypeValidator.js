const { body } = require("express-validator")

const orderTypeActivityTypeValidator = [
    body("order_type_activity_type").isString().withMessage("Order Type Activity Type is required"),
    body("order_type").isString().withMessage("Order Type is required"),
    body("activity_type").isString().withMessage("Activity Type Description is required"),
]

module.exports = {
    orderTypeActivityTypeValidator
}