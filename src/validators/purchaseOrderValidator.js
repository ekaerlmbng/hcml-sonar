const { body } = require("express-validator")

const purchaseOrderValidator = [
    body("po_number").isString().notEmpty().withMessage("Purchase Order Number is required"),
    body("vendor_number").isNumeric().notEmpty().withMessage("Vendor Number is required"),
    body("po_date").isDate().notEmpty().withMessage("Purchase Order Date is required")
]

module.exports = {
    purchaseOrderValidator
}