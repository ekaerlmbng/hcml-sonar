const userFormService = require("../../services/requestPool/userFormService");
const { success, fail } = require("../../utils/response");
const validate = require("../../middlewares/validationMiddleware");
const { createEmcrItemValidator } = require("../../validators/userFormValidator");

const { createUploader, runUpload} = require("../../utils/bindingMulter");

const upload = createUploader({
    allowedFields: {
        photo: { type: "image" },
    },
});


exports.create = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: "photo", maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    createEmcrItemValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await userFormService.create(req);
            return success(res, 201, "User Form created successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];


exports.update = [
    upload.fields([
        { name: "photo", maxCount: 10 },
    ]),
    createEmcrItemValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await userFormService.update(req);
            return success(res, 200, "User Form updated successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.delete = async (req, res, next) => {
    try {
        const result = await userFormService.delete(req);
        return success(res, 200, "User Form deleted successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.importExcel = async (req, res, next) => {
    try {
        const result = await userFormService.importFromExcel(req);
        return success(res, 200, "EMCR Item imported successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.detail = async (req, res, next) => {
    try {
        const result = await userFormService.detail(req);
        return success(res, 200, "User Form detail successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.updateNotes = async (req, res, next) => {
    try {
        const result = await userFormService.updateNotes(req);
        return success(res, 200, "User Form Notes updated successfully", result);
    } catch (error) {
        return next(error);
    }
};