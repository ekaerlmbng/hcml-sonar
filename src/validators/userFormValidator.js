const { body } = require("express-validator");

const mainItemValidator = [
    body("mcr_code")
        .isString().notEmpty()
        .withMessage("MCR code is required"),

    body("item_type")
        .isString().notEmpty()
        .withMessage("Item type is required"),

    body("uom")
        .isString().notEmpty()
        .withMessage("UOM is required"),

    body("critical_consideration")
        .isString().notEmpty()
        .withMessage("Critical Consideration is required"),

    body("safety_consideration")
        .isString().notEmpty()
        .withMessage("Safety Consideration is required"),

    body("inc")
        .isString().notEmpty()
        .withMessage("INC is required"),

    body("specification")
        .isString().notEmpty()
        .withMessage("Long Description (Specification) is required"),

    body("request_objective")
        .isString().notEmpty()
        .withMessage("Request Objective is required"),

    body("currency")
        .isString().notEmpty()
        .withMessage("Currency is required"),

    body("stock_class")
        .isString()
        .notEmpty()
        .withMessage("Stock Class cannot be empty"),

    body("estimated_price")
        .isString().notEmpty()
        .withMessage("Estimated Price is required"),

    body("source_estimated_price")
        .isString().notEmpty()
        .withMessage("Source Estimated Price is required"),

    body("inspection_needed")
        .isString().notEmpty()
        .withMessage("Inspection Needed is required"),

    body("mrp_assessment")
        .exists().withMessage("MRP Assesment is required")
        .isArray({ min: 1 }).withMessage("MRP Assesment must be a non-empty array"),

    body("notes")
        .optional({ nullable: true }).isString()
        .withMessage("Notes is String"),
];

const manufacturerValidator = [
    body("manufacturers")
        .optional({ nullable: true })
        .isArray({ min: 1 })
        .withMessage("Manufacturers must be a non-empty array"),

    body("manufacturers.*.manufacture")
        .if(body("manufacturers").exists())
        .isString().notEmpty()
        .withMessage("Manufacture code is required"),

    body("manufacturers.*.manufacture_ref")
        .optional()
        .isString()
        .withMessage("Manufacture reference must be a string"),

    body("manufacturers.*.manufacture_part_number")
        .optional()
        .isString()
        .withMessage("Manufacture Part Number must be a string"),

    body("manufacturers.*.valid_from")
        .isString().notEmpty()
        .withMessage("Valid From is required"),

    body("manufacturers.*.valid_to")
        .isString().notEmpty()
        .withMessage("Valid To is required"),

    body("manufacturers.*.notes")
        .optional()
        .isString(),
];

const equipmentValidator = [
    body("equipments")
        .optional({ nullable: true })
        .isArray({ min: 1 })
        .withMessage("Equipments must be a non-empty array"),
];

// const attachmentValidator = [
//     body("attachments")
//         .exists().withMessage("Attachments is required")
//         .isArray({ min: 1 }).withMessage("Attachments must be a non-empty array"),
//
//     body("attachments.*.file_id")
//         .isNumeric().notEmpty()
//         .withMessage("File is required"),
// ];

/* =========================================================
   EXPORT
========================================================= */

module.exports = {
    createEmcrItemValidator: [
        ...mainItemValidator,
        ...manufacturerValidator,
        ...equipmentValidator,
        // ...attachmentValidator,
    ],
};
