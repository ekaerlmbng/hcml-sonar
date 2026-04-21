const validate = require("../../middlewares/validationMiddleware")
const euMaterialImageService = require("../../services/itemCatalog/euMaterialImageService")
const {
    euMaterialImageValidator,
} = require("../../validators/euMaterialImageValidator")
const { success, fail } = require("../../utils/response")
const { createUploader, requireFiles, runUpload } = require("../../utils/bindingMulter");

const upload = createUploader({
    allowedFields: {
        eu_material_images: { type: "image" },
    },
});

exports.multipleImages = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'eu_material_images', maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    async (req, res, next) => {
        try {
            await requireFiles(req, 'eu_material_images');
            const result = await euMaterialImageService.create(req)
            success(res, 200, "Material images uploaded successfully", result)
        } catch (error) {
            next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        await euMaterialImageService.delete(req)
        success(res, 200, "Material image deleted successfully")
    } catch (error) {
        next(error)
    }
}
