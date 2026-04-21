const { body } = require("express-validator")

exports.createMailTemplateValidator = [
    body("source_type")
        .trim()
        .notEmpty()
        .withMessage("Source Type is required"),
    body("source").trim().notEmpty().withMessage("Source is required"),
    body("subject").trim().notEmpty().withMessage("Subject is required"),
    body("type").trim().notEmpty().withMessage("Type is required"),
    body("template").trim().notEmpty().withMessage("Template is required"),
]
