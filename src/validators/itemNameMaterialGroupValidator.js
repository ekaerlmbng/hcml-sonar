const { body } = require("express-validator");

const itemNameMaterialGroupValidator = [
    body("inc").isString().withMessage("INC is required").notEmpty().withMessage("INC cannot be empty"),
    body("material_group").isString().withMessage("Material Group is required").notEmpty().withMessage("Material Group cannot be empty"),
];

module.exports = {itemNameMaterialGroupValidator};
