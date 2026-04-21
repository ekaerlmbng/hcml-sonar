const { success, fail } = require("../../utils/response")
const expeditingPackagingService = require("../../services/expediting/expeditingPackagingService")
const {createExpeditingPackagingValidator, updateExpeditingPackagingValidator} = require("../../validators/expeditingPackagingValidator");
const validate = require("../../middlewares/validationMiddleware");
const { createUploader, requireFiles, runUpload } = require("../../utils/bindingMulter");

const upload = createUploader({
    allowedFields: {
        packaging_photo: { type: "image" },
        msds_photo: { type: "image" },
    },
});

exports.list = async (req, res, next) => {
    try {
        const result = await expeditingPackagingService.list(req)
        success(res, 200, "expediting packagings retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.detail = async (req, res, next) => {
    try {
        const result = await expeditingPackagingService.detail(req)
        success(res, 200, "expediting packagings detail retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.delete = async (req, res, next) => {
    try {
        const result = await expeditingPackagingService.delete(req)
        success(res, 200, "Expediting packagings deleted retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.create = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'packaging_photo', maxCount: 10 },
                { name: 'msds_photo', maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    createExpeditingPackagingValidator,
    validate,
    async (req, res, next) => {
        try {
            await requireFiles(req, 'packaging_photo');

            const expediting_packaging = await expeditingPackagingService.create(req)
            success(res, 200, "Expediting packagings created successfully", expediting_packaging)
        } catch (error) {
            next(error)
        }
    },
]

exports.update = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'packaging_photo', maxCount: 10 },
                { name: 'msds_photo', maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    updateExpeditingPackagingValidator,
    validate,
    async (req, res, next) => {
        try {
            await requireFiles(req, 'packaging_photo');

            const expediting = await expeditingPackagingService.update(req)
            success(res, 200, "Expediting packagings updated successfully", expediting)
        } catch (error) {
            next(error)
        }
    },
]