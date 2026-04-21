const { body } = require("express-validator");

const itemNameMaterialTypeValidator = [
    body("inc").isString().withMessage("INC is required").notEmpty().withMessage("INC cannot be empty"),
    body("material_type").isString().withMessage("Material Type is required").notEmpty().withMessage("Material Type cannot be empty"),
];

module.exports = {itemNameMaterialTypeValidator};
