const { body } = require("express-validator")

const mrpTypeValidator = [
    body("mrp_type").isString().withMessage("MRP Type is required"),
    body("mrp_type_description").isString().withMessage("MRP Type Description is required")
]

module.exports = {
    mrpTypeValidator
}