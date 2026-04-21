const { body } = require("express-validator");

const abbreviationValidator = [
    body("code")
        .isString().withMessage("Code is required")
        .notEmpty().withMessage("Code cannot be empty"),

    body("description")
        .isString().withMessage("Description is required")
        .notEmpty().withMessage("Description cannot be empty"),

];

module.exports = { abbreviationValidator };
