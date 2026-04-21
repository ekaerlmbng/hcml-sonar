const validate = require("../../middlewares/validationMiddleware")
const { success, fail } = require("../../utils/response")
const euValuationService = require("../../services/itemCatalog/euValuationService");
const fs = require("fs");

exports.list = async (req, res, next) => {
    try {
        const result = await euValuationService.get(req)
        success(res, 200, "eu valuation retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.exportValuation = async (req, res, next) => {
    try {
        const result = await euValuationService.exportValuation(req)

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
        fs.unlinkSync(req.file.path) // Remove the temporary uploaded file
    }
}