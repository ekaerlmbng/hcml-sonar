const { body } = require("express-validator")

exports.createScriptValidator = [
    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description Type is required"),
    body("action").trim().notEmpty().withMessage("Action is required"),
]
