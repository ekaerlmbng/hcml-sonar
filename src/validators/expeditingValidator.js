const { body } = require("express-validator")

const createExpeditingValidator = [
    body("representative_name")
        .isString()
        .notEmpty()
        .withMessage("Representative name is required"),
    body("representative_phone")
        .isString()
        .notEmpty()
        .withMessage("Representative Phone is required"),
    body("departure_date")
        .isDate()
        .notEmpty()
        .withMessage("Departure Date is required"),
    body("arrival_date")
        .isDate()
        .notEmpty()
        .withMessage("Arrival Date is required"),
    body("delivery_method")
        .isString()
        .notEmpty()
        .withMessage("Delivery Method is required"),
    body("status")
        .isString()
        .isIn(["draft", "processing"])
        .notEmpty()
        .withMessage("Status is required"),
    body("expediting_items")
        .isArray()
        .withMessage("Expediting items must be an array")
        .notEmpty()
        .withMessage("Expediting items cannot be empty")
        .custom((value) => {
            // Validate each item in the expediting_items array
            for (const data of value) {
                const item = JSON.parse(data)
                if (typeof item.packaging_code !== "string" || item.packaging_code === "") {
                    throw new Error(
                        "Each item must have a valid packaging_code (string)"
                    )
                }
                if (typeof item.po_item_code !== "string" || item.po_item_code === "") {
                    throw new Error(
                        "Each item must have a valid po_item_code (string)"
                    )
                }
                if (typeof item.quantity !== "number" || item.quantity === "") {
                    throw new Error(
                        "Each item must have a valid quantity (integer)"
                    )
                }
            }
            return true // Indicate validation passed
        }),
    body("expediting_recipients")
        .isArray()
        .withMessage("Expediting Supporting Docs must be an array")
        .notEmpty()
        .withMessage("Expediting Supporting Docs cannot be empty")
        .custom((value) => {

            for (const data of value) {
                const item = JSON.parse(data)

                if (item.recipient === "") {
                    throw new Error(
                        "Each item must have a valid recipient (string)"
                    )
                }

                if (item.po_number === "") {
                    throw new Error(
                        "Each item must have a valid po_number (string)"
                    )
                }
            }
            return true // Indicate validation passed
        }),
]

const updateExpeditingValidator = [
    body("representative_name")
        .isString()
        .notEmpty()
        .withMessage("Representative name is required"),
    body("representative_phone")
        .isString()
        .notEmpty()
        .withMessage("Representative Phone is required"),
    body("departure_date")
        .isDate()
        .notEmpty()
        .withMessage("Departure Date is required"),
    body("arrival_date")
        .isDate()
        .notEmpty()
        .withMessage("Arrival Date is required"),
    body("delivery_method")
        .isString()
        .notEmpty()
        .withMessage("Delivery Method is required"),
    // body("driver_name")
    //     .isString()
    //     .withMessage("Driver Name is string"),
    // body("driver_phone")
    //     .isString()
    //     .withMessage("Driver Phone is string"),
    // body("police_number")
    //     .isString()
    //     .withMessage("Police Number is string"),
    // body("sim")
    //     .isString()
    //     .withMessage("SIM is string"),
    // body("stnk")
    //     .isString()
    //     .withMessage("STNK is string"),
    // body("keur")
    //     .isString()
    //     .withMessage("KEUR is string"),
    // body("resi_number")
    //     .isString()
    //     .withMessage("Resi Number is string"),
    // body("other_method")
    //     .isString()
    //     .withMessage("Other Method is string"),
    body("status")
        .isString()
        .isIn(["draft", "processing"])
        .notEmpty()
        .withMessage("Status is required"),
    body("expediting_items")
        .isArray()
        .withMessage("Expediting items must be an array")
        .notEmpty()
        .withMessage("Expediting items cannot be empty")
        .custom((value) => {
            // Validate each item in the expediting_items array
            for (const data of value) {
                const item = JSON.parse(data)
                if (typeof item.packaging_code !== "string" || item.packaging_code === "") {
                    throw new Error(
                        "Each item must have a valid packaging_code (string)"
                    )
                }
                if (typeof item.po_item_code !== "string" || item.po_item_code === "") {
                    throw new Error(
                        "Each item must have a valid po_item_code (string)"
                    )
                }
                if (typeof item.quantity !== "number" || item.quantity === "") {
                    throw new Error(
                        "Each item must have a valid quantity (integer)"
                    )
                }
            }
            return true // Indicate validation passed
        }),
    body("expediting_recipients")
        .isArray()
        .withMessage("Expediting Supporting Docs must be an array")
        .notEmpty()
        .withMessage("Expediting Supporting Docs cannot be empty")
        .custom((value) => {

            for (const data of value) {
                const item = JSON.parse(data)

                if (item.recipient === "") {
                    throw new Error(
                        "Each item must have a valid recipient (string)"
                    )
                }

                if (item.po_number === "") {
                    throw new Error(
                        "Each item must have a valid po_number (string)"
                    )
                }
            }
            return true // Indicate validation passed
        }),
]

module.exports = {
    createExpeditingValidator,
    updateExpeditingValidator,
}