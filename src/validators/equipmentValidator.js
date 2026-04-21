const { body } = require("express-validator")

const equipmentValidator = [
    body("equipment").isString().withMessage("Equipment is required"),
    body("equipment_name").isString().withMessage("Equipment Name is required"),
]

module.exports = {
    equipmentValidator
}