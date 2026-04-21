const { body } = require("express-validator")

const clientValidator = [
    body("code").isString().withMessage("Code is required"),
    body("description").isString().withMessage("Description is required"),
]

module.exports = {
    clientValidator
}