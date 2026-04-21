const { body } = require("express-validator")

const euColloquialValidator = [
    body("material_number").trim().notEmpty().withMessage("Material Number is required"),
    body("colloquial").trim().notEmpty().withMessage("Colloquial is required"),
]

module.exports = {
    euColloquialValidator
}