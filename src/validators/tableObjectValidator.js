const { body } = require("express-validator")

const createTableObjectValidator = [
    body("table_object_code").isString().notEmpty().withMessage("Table Object Code is required"),
    body("object").isString().notEmpty().withMessage("Object is required"),
    body("attribute").isString().notEmpty().withMessage("Attribute is required"),
]

const updateTableObjectValidator = [
    body("object").isString().notEmpty().withMessage("Object is required"),
    body("attribute").isString().notEmpty().withMessage("Attribute is required"),
]

module.exports = {
    createTableObjectValidator,
    updateTableObjectValidator
}
