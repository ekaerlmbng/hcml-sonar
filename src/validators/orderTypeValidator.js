const { body } = require("express-validator")

const orderTypeValidator = [
    body("order_type").isString().withMessage("Order Type is required"),
    body("order_type_description").isString().withMessage("Order Type Description is required"),
    body("priority_type").isString().withMessage("Priority Type is required"),
]

module.exports = {
    orderTypeValidator
}