const { body } = require("express-validator")

exports.createNotificationTemplateValidator = [
    body("source_type")
        .trim()
        .notEmpty()
        .withMessage("Source Type is required"),
    body("source").trim().notEmpty().withMessage("Source is required"),
    body("subject").trim().notEmpty().withMessage("Subject is required"),
    body("message").trim().notEmpty().withMessage("Message is required"),
    body("target_url").trim().notEmpty().withMessage("Target URL is required"),
    body("wa_message").optional().trim(),
]
