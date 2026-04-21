const { body } = require("express-validator")

const orderComponentValidator = [
    body("eu_location").notEmpty().withMessage("eu_location is required"),
    body("unloading_point")
        .notEmpty()
        .withMessage("unloading_point is required"),
    body("material_number")
        .notEmpty()
        .withMessage("material_number is required"),
    body("quantity")
        .notEmpty()
        .withMessage("quantity is required")
        .isInt()
        .withMessage("quantity must be an integer"),
]

const orderComponentUpdateValidator = [
    body("quantity")
        .notEmpty()
        .withMessage("quantity is required")
        .isInt()
        .withMessage("quantity must be an integer"),
    body("activity_number")
        .optional({ nullable: true })
        .isString()
        .withMessage("activity_number must be a string"),
]

const orderValidator = [
    body("type")
        .isIn(["create", "save", "cargo", "update"])
        .withMessage(
            "Type must be either 'create', 'save', 'cargo' or 'update'"
        ),
]

const orderComponentUpsertValidator = [
    body("order_component_code")
        .notEmpty()
        .withMessage("order_component_code is required"),
    body("order_code").notEmpty().withMessage("order_code is required"),
    body("material_number")
        .notEmpty()
        .withMessage("material_number is required"),
    body("quantity").notEmpty().withMessage("quantity is required"),
    body("reservation_item")
        .notEmpty()
        .withMessage("reservation_item is required"),
]

const orderOperationUpsertValidator = [
    body("order_operation")
        .notEmpty()
        .withMessage("order_operation is required"),
    body("order_code").notEmpty().withMessage("order_code is required"),
    body("activity_number")
        .notEmpty()
        .withMessage("activity_number is required"),
    body("work_center").notEmpty().withMessage("work_center is required"),
]

const orderSettlementUpsertValidator = [
    body("settlement_rule")
        .notEmpty()
        .withMessage("settlement_rule is required"),
    body("order_code").notEmpty().withMessage("order_code is required"),
    body("object_number").notEmpty().withMessage("object_number is required"),
    body("distribution_sequence")
        .notEmpty()
        .withMessage("distribution_sequence is required"),
    body("category").notEmpty().withMessage("category is required"),
    body("settlement_receiver")
        .notEmpty()
        .withMessage("settlement_receiver is required"),
    body("percentage").notEmpty().withMessage("percentage is required"),
    body("settlement_type").exists().withMessage("settlement_type is required"),
    body("distribution_rule_group")
        .notEmpty()
        .withMessage("distribution_rule_group is required"),
]

const createOrUpdateOrder = [
    body("order_code").notEmpty().withMessage("order_code is required"),
    body("status").notEmpty().withMessage("status is required"),
]

module.exports = {
    orderComponentValidator,
    orderComponentUpdateValidator,
    orderValidator,
    orderComponentUpsertValidator,
    orderOperationUpsertValidator,
    orderSettlementUpsertValidator,
    createOrUpdateOrder,
}
