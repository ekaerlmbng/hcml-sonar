const { body } = require("express-validator")

const faqValidator = [
    body("question").trim().notEmpty().withMessage("Question is required"),
    body("answer").trim().notEmpty().withMessage("Answer is required"),
]

module.exports = {
    faqValidator,
}
