const draftListService = require("../../services/requestPool/draftListService");
const { success, fail } = require("../../utils/response");
const validate = require("../../middlewares/validationMiddleware");
const { draftListValidator } = require("../../validators/draftListValidator");
const { createUploader, requireFiles, runUpload} = require("../../utils/bindingMulter");

const upload = createUploader({
    allowedFields: {
        document: { type: "pdf" },
        estimated_price_document: { type: "pdf" },
    },
});


exports.listDraft = async (req, res, next) => {
    try {
        const result = await draftListService.listDraft(req);
        return success(res, 200, "Draft List retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.detail = async (req, res, next) => {
    try {
        const result = await draftListService.detail(req);
        return success(res, 200, "Draft List retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.create = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: "document", maxCount: 10 },
                { name: "estimated_price_document", maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    draftListValidator,
    validate,
    async (req, res, next) => {
        try {
            await requireFiles(req, "document")
            await requireFiles(req, "estimated_price_document")
            const result = await draftListService.create(req);
            return success(res, 201, "Draft List created successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.update = [
    upload.fields([
        { name: "document", maxCount: 10 },
        { name: "estimated_price_document", maxCount: 10 },
    ]),
    draftListValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await draftListService.update(req);
            return success(res, 201, "Draft List updated successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.delete = async (req, res, next) => {
    try {
        const result = await draftListService.delete(req);
        return success(res, 200, "Draft List deleted successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.send = async (req, res, next) => {
    try {
        const result = await draftListService.send(req);
        return success(res, 200, "Draft List sended successfully", result);
    } catch (error) {
        return next(error);
    }
};
