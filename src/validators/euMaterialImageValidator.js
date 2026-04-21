const { body } = require("express-validator")

const euMaterialImageValidator = [
    body('eu_material_images')
        .custom((value, { req }) => {
            const files = req.files;

            if (!files) {
                throw new Error('No file uploaded.');
            }

            const allowedFileTypes = ['image/jpeg', 'image/png']

            for(let i of files){
                if (!allowedFileTypes.includes(i.mimetype)) {
                    throw new Error('Invalid file type. Only jpeg or png files are allowed.');
                }
            }

            return true; // Validation passed
        }),
]

module.exports = {
    euMaterialImageValidator
}