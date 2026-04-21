const { body } = require("express-validator")

const euLocationValidator = [
    body("eu_location_code").trim().notEmpty().withMessage("Eu Location Code is required"),
    body("material_number").trim().notEmpty().withMessage("Material Number is required"),
    body("plant_location").trim().notEmpty().withMessage("Plant Location is required"),
    body("soh").isNumeric().notEmpty().withMessage("SOH is required"),
]

module.exports = {
    euLocationValidator
}