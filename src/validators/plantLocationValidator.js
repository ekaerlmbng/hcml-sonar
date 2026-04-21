const { body } = require("express-validator")

const plantLocationValidator = [
    body("plant_location").trim().notEmpty().withMessage("Plant Location is required"),
    body("plant").trim().notEmpty().withMessage("Plant is required"),
    body("location").trim().notEmpty().withMessage("Location is required"),
    body("location_description").trim().notEmpty().withMessage("Location Description is required"),
]

module.exports = {
    plantLocationValidator
}