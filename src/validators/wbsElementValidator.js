const { body } = require("express-validator")

const wbsElementValidator = [
    body("wbs_element").isString().withMessage("WBS Element is required"),
    body("wbs_element_pos").isString().withMessage("WBS Element Pos is required"),
    body("wbs_element_desc").isString().withMessage("WBS Element Description is required"),
]

module.exports = {
    wbsElementValidator
}