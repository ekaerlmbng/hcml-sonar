const { body } = require("express-validator")

const plannerGroupValidator = [
    body("plant_code").isString().withMessage("Plant Code is required"),
    body("planner_group").isString().withMessage("Planner Group is required"),
    body("planner_group_name").isString().withMessage("Planner Group Name is required"),
]

module.exports = {
    plannerGroupValidator
}