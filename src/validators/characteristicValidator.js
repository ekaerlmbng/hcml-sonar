const { body } = require("express-validator");

const characteristicValidator = [

    body("characteristic")
        .isString().withMessage("Characteristic is required")
        .notEmpty().withMessage("Characteristic cannot be empty"),

    body("char_sap")
        .isString().withMessage("SAP Characteristic is required")
        .notEmpty().withMessage("SAP Characteristic cannot be empty"),


    body("single_or_multiple")
        .isString().withMessage("Single or Multiple is required")
        .notEmpty().withMessage("Single or Multiple cannot be empty"),
];

module.exports = { characteristicValidator };
