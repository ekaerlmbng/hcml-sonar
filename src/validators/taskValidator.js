const { body } = require("express-validator")

const createTaskValidator = [
    body("task").isString().notEmpty().withMessage("Task is required"),
    // body("description").isString().notEmpty().withMessage("Description is required"),
    body("source_type")
        .isString()
        .notEmpty()
        .withMessage("Source Type is required"),
    body("source").isString().notEmpty().withMessage("Source is required"),
    body("view_target")
        .isString()
        .notEmpty()
        .withMessage("View Target is required"),
    body("view_url").isString().notEmpty().withMessage("View URL is required"),
    body("process_target")
        .isString()
        .notEmpty()
        .withMessage("Process Target is required"),
    body("process_url")
        .isString()
        .notEmpty()
        .withMessage("Process URL is required"),
    // body("duration").isNumeric().notEmpty().withMessage("Duration is required"),
]

const updateTaskValidator = [
    body("task").isString().withMessage("Task is required"),
    // body("description").isString().withMessage("Description is required"),
    body("source_type").isString().withMessage("Source Type is required"),
    body("source").isString().withMessage("Source is required"),
    body("view_target").isString().withMessage("View Target is required"),
    body("view_url").isString().withMessage("View URL is required"),
    body("process_target").isString().withMessage("Process Target is required"),
    body("process_url").isString().withMessage("Process URL is required"),
    // body("duration").isNumeric().withMessage("Duration is required"),
]

module.exports = {
    createTaskValidator,
    updateTaskValidator,
}
