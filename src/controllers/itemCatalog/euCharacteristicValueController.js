const validate = require("../../middlewares/validationMiddleware")
const euCharacteristicValueService = require('../../services/itemCatalog/euCharacteristicValueService')
const { success, fail } = require("../../utils/response")
const fs = require("fs");

exports.list = async (req, res, next) => {
    try {
        const result = await euCharacteristicValueService.get(req)
        success(res, 200, "eu char value retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.exportChar = async (req, res, next) => {
    try {
        const result = await euCharacteristicValueService.exportChar(req)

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