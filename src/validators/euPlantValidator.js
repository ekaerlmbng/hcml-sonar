const { body } = require("express-validator")

const euPlantValidator = [
    body("material_number").trim().notEmpty().withMessage("Material Number is required"),
    body("plant").trim().notEmpty().withMessage("Plant is required"),
    body("safety_stock").isNumeric().notEmpty().withMessage("Safety Stock is required"),
    body("mrp_type").isString().notEmpty().withMessage("MRP Type is required"),
]

module.exports = {
    euPlantValidator
}