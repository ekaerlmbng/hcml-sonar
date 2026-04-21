const { body } = require("express-validator")

const createUserValidator = [
    body("username").trim().notEmpty().withMessage("Username is required"),
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email")
        .isEmail()
        .withMessage("Valid email is required"),
    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),
]

const updateUserValidator = [
    body("username").trim().notEmpty().withMessage("Username is required"),
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email")
        .isEmail()
        .withMessage("Valid email is required"),
    body("password")
        .optional()
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),
]

module.exports = {
    createUserValidator,
    updateUserValidator,
}
