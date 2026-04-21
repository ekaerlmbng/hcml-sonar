const { success, fail } = require("../../utils/response")
const expeditingService = require("../../services/expediting/expeditingService")
const {createExpeditingValidator, updateExpeditingValidator} = require("../../validators/expeditingValidator");
const validate = require("../../middlewares/validationMiddleware");
const { createUploader, requireFiles, runUpload } = require("../../utils/bindingMulter");

const upload = createUploader({
    allowedFields: {
        delivery_order: { type: ["image", "pdf"] },
        purchase_order: { type: ["image", "pdf"] },
        coc: { type: ["image", "pdf"] },
        coo: { type: ["image", "pdf"] },
        sim: { type: ["image", "pdf"] },
        keur: { type: ["image", "pdf"] },
        stnk: { type: ["image", "pdf"] },
    },
});

exports.list = async (req, res, next) => {
    try {
        const result = await expeditingService.list(req)
        success(res, 200, "expediting retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getPOExpediting = async (req, res, next) => {
    try {
        const result = await expeditingService.getPOExpediting(req)
        success(res, 200, "po expediting retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.detail = async (req, res, next) => {
    try {
        const result = await expeditingService.detail(req)
        success(res, 200, "expediting detail retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.delete = async (req, res, next) => {
    try {
        const result = await expeditingService.delete(req)
        success(res, 200, "expediting delete retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.create = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'delivery_order', maxCount: 10 },
                { name: 'purchase_order', maxCount: 10 },
                { name: 'coc', maxCount: 10 },
                { name: 'coo', maxCount: 10 },
                { name: 'sim', maxCount: 10 },
                { name: 'keur', maxCount: 10 },
                { name: 'stnk', maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    createExpeditingValidator,
    validate,
    async (req, res, next) => {
        try {
            await requireFiles(req, 'sim');
            await requireFiles(req, 'keur');
            await requireFiles(req, 'stnk');
            await requireFiles(req, 'delivery_order');
            await requireFiles(req, 'purchase_order');

            const status = req.body.status;
            const expediting = await expeditingService.create(req);

            return success(
                res,
                200,
                `Expediting ${status === "draft" ? "saved in draft" : "created"} successfully`,
                expediting
            );

        } catch (error) {
            return next(error);
        }
    }
];

exports.update = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'delivery_order', maxCount: 10 },
                { name: 'purchase_order', maxCount: 10 },
                { name: 'coc', maxCount: 10 },
                { name: 'coo', maxCount: 10 },
                { name: 'sim', maxCount: 10 },
                { name: 'keur', maxCount: 10 },
                { name: 'stnk', maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    updateExpeditingValidator,
    validate,
    async (req, res, next) => {
        try {
            await requireFiles(req, 'sim');
            await requireFiles(req, 'keur');
            await requireFiles(req, 'stnk');
            await requireFiles(req, 'delivery_order');
            await requireFiles(req, 'purchase_order');
            const expediting = await expeditingService.update(req)
            success(res, 200, "Expediting updated successfully", expediting)
        } catch (error) {
            next(error)
        }
    },
]

exports.getProcessingWarehouse = async (req, res, next) => {
    try {
        const result = await expeditingService.getProcessingWarehouse(req)
        success(res, 200, "expediting retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getSummary = async (req, res, next) => {
    try {
        const result = await expeditingService.summary(req)
        success(res, 200, "expediting summary retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.tracking = async (req, res, next) => {
    try {
        const result = await expeditingService.tracking(req)
        success(res, 200, "expediting tracking retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.nextApproval = async (req, res, next) => {
    try {
        const result = await expeditingService.nextApproval(req)
        success(res, 200, "expediting next approval retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}