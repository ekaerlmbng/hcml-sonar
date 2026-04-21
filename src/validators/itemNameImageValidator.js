const {body} = require("express-validator");

const itemNameImageValidator = [
    body("inc")
        .trim()
        .notEmpty().withMessage("INC is required")
        .isString().withMessage("INC must be a string"),
];

module.exports = {itemNameImageValidator};
