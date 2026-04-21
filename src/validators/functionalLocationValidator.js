const { body } = require("express-validator")

const functionalLocationValidator = [
    body("func_loc").isString().withMessage("Func Loc is required"),
    body("func_loc_description").isString().withMessage("Func Loc Description is required"),
]

module.exports = {
    functionalLocationValidator
}