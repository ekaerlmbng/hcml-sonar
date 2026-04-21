const { body } = require("express-validator")

const mainWorkCenterValidator = [
    body("main_work_center").isString().withMessage("Main Work Center is required"),
    body("main_work_center_desc").isString().withMessage("Main Work Center Description is required"),
]

module.exports = {
    mainWorkCenterValidator
}