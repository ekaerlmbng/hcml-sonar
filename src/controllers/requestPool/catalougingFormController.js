const catalougingFormService = require("../../services/requestPool/catalougingFormService");
const checkDuplicateService = require("../../services/requestPool/checkDuplicateService");
const { success, fail } = require("../../utils/response");
const validate = require("../../middlewares/validationMiddleware");
const { updateEmcrItemCatalogValidator } = require("../../validators/catalougingFormValidator");
const { createUploader, runUpload} = require("../../utils/bindingMulter");
const fs = require("fs");

const upload = createUploader({
    allowedFields: {
        cat_attachments: { type: "" },
    },
});

exports.updateForm = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'cat_attachments', maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    updateEmcrItemCatalogValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await catalougingFormService.update(req);
            return success(res, 200, "Catalouging Form updated successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.checkDuplicate = async (req, res, next) => {
    try {
        const result = await checkDuplicateService.checkDuplicate(req);
        return success(res, 200, "Check duplicate successfully", result);
    } catch (error) {
        return next(error);
    }
}

exports.nextApproval = async (req, res, next) => {
    try {
        const result = await catalougingFormService.nextApproval(req);
        return success(res, 200, "Next approval successfully retrivied", result);
    } catch (error) {
        return next(error);
    }
}

exports.updateMaterialNumber = async (req, res, next) => {
    try {
        const result = await catalougingFormService.updateMaterialNumber(req);
        return success(res, 200, "Update material number successfully updated", result);
    } catch (error) {
        return next(error);
    }
}

exports.exportDescription = async (req, res, next) => {
    try {
        const buffer = await checkDuplicateService.exportDuplicateLongDesc(req);

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=duplicate_materials.xlsx"
        );
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        return res.send(buffer);

    } catch (error) {
        return next(error);
    }
};

exports.updateStatus = async (req, res, next) => {
    try {
        const result = await catalougingFormService.updateStatus(req);
        return success(res, 200, "Status successfully updated", result);
    } catch (error) {
        return next(error);
    }
}

exports.exportKPIApproval = async (req, res, next) => {
    try {
        const result = await catalougingFormService.exportKPIApproval(req)
        res.download(result, (err) => {
            if (err) {
                fail(res, 500, "Failed to download file excel : " + err.message)
            } else {
                fs.unlinkSync(result);
            }
        });
    } catch (error) {
        next(error)
    }

    if (req.file) {
        fs.unlinkSync(req.file.path)
    }
}

exports.exportKPICataloguer = async (req, res, next) => {
    try {
        const result = await catalougingFormService.exportKPICataloguer(req)
        res.download(result, (err) => {
            if (err) {
                fail(res, 500, "Failed to download file excel : " + err.message)
            } else {
                fs.unlinkSync(result);
            }
        });
    } catch (error) {
        next(error)
    }

    if (req.file) {
        fs.unlinkSync(req.file.path)
    }
}