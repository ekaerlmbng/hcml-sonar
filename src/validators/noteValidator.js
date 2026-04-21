const { body } = require("express-validator")

const noteValidator = [
    body("title").isString().withMessage("Title is required"),
    body("note").isString().withMessage("Note is required"),
]

module.exports = {
    noteValidator
}