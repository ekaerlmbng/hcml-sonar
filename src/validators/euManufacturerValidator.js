const { body } = require("express-validator")

const euManufacturerValidator = [
    body("material_number").trim().notEmpty().withMessage("Material Number is required"),
    body("mpn_number").trim().notEmpty().withMessage("MPN Number is required"),
    body("manufacture_code").trim().notEmpty().withMessage("Manufacture Code is required"),
    body("manufacture_ref").trim().notEmpty().withMessage("Manufacture Ref is required"),
]

module.exports = {
    euManufacturerValidator
}