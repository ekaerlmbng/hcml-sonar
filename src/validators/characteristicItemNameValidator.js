const { body } = require("express-validator");

const characteristicItemNameValidator = [
    body("sequence")
        .isInt({ min: 1 }).withMessage("Sequence must be a positive integer"),

    body("sequence_shortdes")
        .isInt({ min: 1 }).withMessage("Sequence short description must be a positive integer"),

    body("inc")
        .isString().withMessage("INC must be a string")
        .notEmpty().withMessage("INC is required"),

    body("characteristic_code")
        .isString().withMessage("Characteristic code must be a string")
        .notEmpty().withMessage("Characteristic code is required"),

    body("separator")
        .isString().withMessage("Separator must be a string")
        .notEmpty().withMessage("Separator is required"),
];

const characteristicItemNameValueValidator = [
    body("cin_code")
        .isString().withMessage("CIN code must be a string")
        .notEmpty().withMessage("CIN code is required"),

    body("characteristic_value")
        .isString().withMessage("Characteristic value must be a string")
        .notEmpty().withMessage("Characteristic value is required"),

    body("abbreviation")
        .optional({ nullable: true })
        .isString().withMessage("Abbreviation must be a string"),

    body("approved")
        .isInt({ min: 0, max: 1 })
        .withMessage("Approved must be 0 (not approved) or 1 (approved)"),
];

const characteristicItemNameBulkValidator = [
    body("items")
        .isArray({ min: 1 })
        .withMessage("Items must be a non-empty array"),

    body("items.*.sequence")
        .isInt({ min: 1 })
        .withMessage("Sequence must be a positive integer"),

    body("items.*.sequence_shortdes")
        .isInt({ min: 1 })
        .withMessage("Sequence short description must be a positive integer"),

    body("items.*.inc")
        .isString()
        .notEmpty()
        .withMessage("INC is required"),

    body("items.*.characteristic_code")
        .isString()
        .notEmpty()
        .withMessage("Characteristic code is required"),

    body("items.*.separator")
        .isString()
        .notEmpty()
        .withMessage("Separator is required"),
];


const characteristicItemNameValueBulkValidator = [
    // values harus array
    body("values")
        .isArray({ min: 1 })
        .withMessage("Values must be a non-empty array"),

    // cin_code
    body("values.*.cin_code")
        .isString()
        .withMessage("CIN code must be a string")
        .notEmpty()
        .withMessage("CIN code is required"),

    // characteristic_value
    body("values.*.characteristic_value")
        .isString()
        .withMessage("Characteristic value must be a string")
        .notEmpty()
        .withMessage("Characteristic value is required"),

    // abbreviation (optional)
    body("values.*.abbreviation")
        .optional({ nullable: true })
        .isString()
        .withMessage("Abbreviation must be a string"),

    // approved
    body("values.*.approved")
        .optional()
        .isInt({ min: 0, max: 1 })
        .withMessage("Approved must be 0 (not approved) or 1 (approved)"),
];

module.exports = {
    characteristicItemNameValidator,
    characteristicItemNameValueValidator,
    characteristicItemNameBulkValidator,
    characteristicItemNameValueBulkValidator,
};
