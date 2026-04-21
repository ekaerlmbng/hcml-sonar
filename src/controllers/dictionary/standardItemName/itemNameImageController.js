const validate = require("../../../middlewares/validationMiddleware")
const itemNameImageService = require("../../../services/dictionary/standardItemName/itemNameImageService")
const {itemNameImageValidator} = require("../../../validators/itemNameImageValidator")
const { success, fail } = require("../../../utils/response")
const { createUploader, requireFiles, runUpload} = require("../../../utils/bindingMulter");

const upload = createUploader({
    allowedFields: {
        images: { type: "image" },
    },
});


exports.list = async (req, res, next) => {
    try {
        const result = await itemNameImageService.list(req)
        return success(res, 200, "item name image retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'images', maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    itemNameImageValidator,
    validate,
    async (req, res, next) => {
        try {
            await requireFiles(req, "images")
            const result = await itemNameImageService.create(req);
            return success(res, 200, "item name image created successfully", result);
        } catch (error) {
            return next(error);
        }
    }
];



exports.delete = async (req, res, next) => {
    try {
        const result = await itemNameImageService.delete(req)
        return success(res, 200, "item name image deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}