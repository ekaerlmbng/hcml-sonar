const { body } = require("express-validator");

const itemNameValidator = [
    body("inc").isString().withMessage("INC is required").notEmpty().withMessage("INC cannot be empty"),
    body("item_name").isString().withMessage("Item Name is required").notEmpty().withMessage("Item Name cannot be empty"),
    body("short_name").isString().withMessage("Short Name is required").notEmpty().withMessage("Short Name cannot be empty"),
    body("definition_eng").optional({ nullable: true }).isString().withMessage("Definition (ENG) must be a string"),
    body("definition_ind").optional({ nullable: true }).isString().withMessage("Definition (IND) must be a string")
];

module.exports = {itemNameValidator};
