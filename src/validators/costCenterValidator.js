const { body } = require("express-validator")

const costCenterValidator = [
    body("cost_center").isString().withMessage("Cost Center is required"),
    body("cost_center_desc").isString().withMessage("Cost Center Description is required"),
]

module.exports = {
    costCenterValidator
}