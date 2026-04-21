const { body } = require("express-validator")

const euMaterialValidator = [
    // body("material_type").trim().notEmpty().withMessage("Material Type is required"),
    // body("material_group").trim().notEmpty().withMessage("Material Group is required"),
    body("uom").trim().notEmpty().withMessage("UOM is required"),
    body("short_description").trim().notEmpty().withMessage("Short Description is required"),
    body("long_description").trim().notEmpty().withMessage("Long Description is required"),
    body("source_type").trim().notEmpty().withMessage("Source Type is required"),
    body("condition").trim().notEmpty().withMessage("Condition is required"),
]

const euMaterialUpdateValidator = [
    // body("material_type").isString().notEmpty().withMessage("Material Type is required"),
    // body("material_group").isString().notEmpty().withMessage("Material Group is required"),
    // body("uom").isString().notEmpty().withMessage("UOM is required"),
    // body("short_description").isString().notEmpty().withMessage("Short Description is required"),
    // body("long_description").isString().notEmpty().withMessage("Long Description is required"),
    body("source_type").isString().notEmpty().withMessage("Source Type is required"),
    body("eu_plants").isArray().withMessage("Eu plants must be array"),
    body("eu_locations").isArray().withMessage("Eu locations must be array"),
    body("eu_colloquials")
        .isArray()
        .withMessage("Eu Colloquials must be an array")
        .notEmpty()
        .withMessage("Eu Colloquials cannot be empty")
        .custom((value) => {
            // Validate each item in the expediting_items array
            for (const data of value) {
                if (typeof data.colloquial !== "string" || data.po_item_code === "") {
                    throw new Error(
                        "Each item must have a valid colloquial (string)"
                    )
                }
            }
            return true // Indicate validation passed
        }),
]

const euMaterialImportValidator = [
    body('eu_material_excel')
        .custom((value, { req }) => {
            const file = req.file
            if (!file) {
                throw new Error('No file uploaded.')
            }

            // Check file type
            const allowedFileTypes = [
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
                'application/vnd.ms-excel', // .xls
            ];

            if (!allowedFileTypes.includes(file.mimetype)) {
                throw new Error('Invalid file type. Only .xlsx and .xls files are allowed.')
            }

            return true // Validation passed
        }),
]

module.exports = {
    euMaterialValidator,
    euMaterialImportValidator,
    euMaterialUpdateValidator
}