const { body } = require("express-validator")

const manufacturValidator = [
    body("manufacture_code").trim().notEmpty().withMessage("Manufacture Code is required"),
    body("manufacture_name").trim().notEmpty().withMessage("Manufacture Name is required"),
]

module.exports = {
    manufacturValidator
}