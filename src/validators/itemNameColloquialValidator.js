const { body } = require("express-validator");

const itemNameColloquialValidator = [
    body("inc")
        .trim()
        .notEmpty().withMessage("INC is required")
        .isString().withMessage("INC must be a string"),

    body("colloquial_name")
        .trim()
        .notEmpty().withMessage("Colloquial Name is required")
        .isString().withMessage("Colloquial Name must be a string"),
];

module.exports = { itemNameColloquialValidator };
