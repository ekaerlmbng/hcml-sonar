const { body } = require("express-validator")

const createPurchaseOrderItemScheduleValidator = [
    body("po_item_schedule_code").isString().withMessage("PO Item Schedule Code is required"),
    body("po_item_code").isString().withMessage("PO Item Code is required"),
    body("delivery_date").isString().withMessage("Delivery Date is required"),
    body("scheduled_qty").isNumeric().withMessage("Scheduled Qty is required"),
]

module.exports = {
    createPurchaseOrderItemScheduleValidator
}