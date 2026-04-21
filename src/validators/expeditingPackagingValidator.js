const { body } = require("express-validator")

const createExpeditingPackagingValidator = [
    body("description").isString().notEmpty().withMessage("Description is required"),
    body("width").isNumeric().notEmpty().withMessage("Width is required"),
    body("length").isNumeric().notEmpty().withMessage("Length is required"),
    body("height").isNumeric().notEmpty().withMessage("Height is required"),
    body("material_type").isString().notEmpty().withMessage("Material Type is required"),
    body("packaging_photo").custom((value, { req }) => {
        const files = req.files.packaging_photo
        if (!files) {
            throw new Error("No file uploaded.")
        }

        const allowedFileTypes = ["image/jpeg", "image/png"]

        for (let i of files) {
            if (!allowedFileTypes.includes(i.mimetype)) {
                throw new Error(
                    "Invalid file type. Only jpeg or png files are allowed."
                )
            }
        }

        return true // Validation passed
    }),
    body("msds_photo").custom((value, { req }) => {
        const files = req.files.msds_photo

        if(files){
            const allowedFileTypes = ["image/jpeg", "image/png", "application/pdf"]

            for (let i of files) {
                if (!allowedFileTypes.includes(i.mimetype)) {
                    throw new Error(
                        "Invalid file type. Only jpeg or png files are allowed."
                    )
                }
            }
        }

        return true // Validation passed
    }),
]

const updateExpeditingPackagingValidator = [
    body("description").isString().notEmpty().withMessage("Description is required"),
    body("width").isNumeric().notEmpty().withMessage("Width is required"),
    body("length").isNumeric().notEmpty().withMessage("Length is required"),
    body("height").isNumeric().notEmpty().withMessage("Height is required"),
    body("material_type").isString().notEmpty().withMessage("Material Type is required"),
    body("packaging_photo").custom((value, { req }) => {
        const files = req.files.packaging_photo
        if (!files) {
            throw new Error("No file uploaded.")
        }

        const allowedFileTypes = ["image/jpeg", "image/png"]

        for (let i of files) {
            if (!allowedFileTypes.includes(i.mimetype)) {
                throw new Error(
                    "Invalid file type. Only jpeg or png files are allowed."
                )
            }
        }

        return true // Validation passed
    }),
    body("msds_photo").custom((value, { req }) => {
        const files = req.files.msds_photo

        if(files){
            const allowedFileTypes = ["image/jpeg", "image/png", "application/pdf"]

            for (let i of files) {
                if (!allowedFileTypes.includes(i.mimetype)) {
                    throw new Error(
                        "Invalid file type. Only jpeg or png files are allowed."
                    )
                }
            }
        }

        return true // Validation passed
    }),
]

module.exports = {
    createExpeditingPackagingValidator,
    updateExpeditingPackagingValidator,
}