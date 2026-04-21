const { body } = require("express-validator");

const draftListValidator = [
    body("subject")
        .isString()
        .withMessage("Subject must be a string")
        .notEmpty()
        .withMessage("Subject is required"),

    body("request_type")
        .isString()
        .withMessage("Request Type must be a string")
        .notEmpty()
        .withMessage("Request Type is required"),

    body("request_for")
        .isString()
        .withMessage("Request For must be a string")
        .notEmpty()
        .withMessage("Request For is required"),

    body("cc_person")
        .isArray({ min: 1 })
        .withMessage("CC Person must be a non-empty array"),

    body("departement")
        .isString()
        .withMessage("Departement must be a string")
        .notEmpty()
        .withMessage("Departement is required"),
];

module.exports = {
    draftListValidator,
};
