const { body } = require("express-validator")

const companyValidator = [
    body("client").isString().withMessage("Client is required"),
    body("code").isString().withMessage("Code is required"),
    body("description").isString().withMessage("Description is required"),
]

module.exports = {
    companyValidator
}