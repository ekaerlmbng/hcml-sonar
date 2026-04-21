const { body } = require("express-validator")

const materialTypeValidator = [
    body("code").trim().notEmpty().withMessage("Code is required"),
    body("description").trim().notEmpty().withMessage("Description is required"),
]

module.exports = {
    materialTypeValidator
}