const { body } = require("express-validator")

const uomValidator = [
    body("code").trim().notEmpty().withMessage("Code is required"),
    body("description").trim(),
]

module.exports = {
    uomValidator
}