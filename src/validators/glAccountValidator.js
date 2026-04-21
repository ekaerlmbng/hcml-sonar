const { body } = require("express-validator")

const glAccountValidator = [
    body("gl_account_number").isString().withMessage("GL Account Number is required"),
    body("gl_account_description").isString().withMessage("GL Account Description is required"),
]

module.exports = {
    glAccountValidator
}