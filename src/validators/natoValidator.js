const { body } = require("express-validator");

const natoValidator = [
    body("nsc")
        .isString().withMessage("NSC is required")
        .notEmpty().withMessage("NSC cannot be empty"),

    body("description")
        .optional({ nullable: true })
        .isString().withMessage("Description must be a string"),

    body("definition_eng")
        .optional({ nullable: true })
        .isString().withMessage("Definition (ENG) must be a string"),

    body("definition_ind")
        .optional({ nullable: true })
        .isString().withMessage("Definition (IND) must be a string"),
];

module.exports = { natoValidator };
