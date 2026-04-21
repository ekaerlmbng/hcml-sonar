const { body } = require("express-validator")

const plantValidator = [
    body("plant").trim().notEmpty().withMessage("Plant is required"),
    body("plant_description").trim().notEmpty().withMessage("Plant Description is required"),
    body("city").trim().notEmpty().withMessage("City is required"),
    body("address").trim().notEmpty().withMessage("Address is required"),
]

module.exports = {
    plantValidator
}