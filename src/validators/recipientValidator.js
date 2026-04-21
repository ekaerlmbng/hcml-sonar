const { body } = require("express-validator")

const recipientValidator = [
    body("user_code").isString().withMessage("User Code is required"),
    body("area").isString().withMessage("Area is required"),
]

module.exports = {
    recipientValidator
}