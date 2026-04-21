const { body } = require("express-validator")

const roleValidator = [
    body("role_name").trim().notEmpty().withMessage("Role Name is required"),
    body("permissions")
        .notEmpty()
        .isArray()
        .withMessage("Permissions must be an array"),
]

module.exports = {
    roleValidator,
}
