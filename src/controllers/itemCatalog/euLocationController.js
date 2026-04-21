const validate = require("../../middlewares/validationMiddleware")
const euLocationService = require('../../services/itemCatalog/euLocationService')
const {euLocationValidator} = require("../../validators/euLocationValidator")
const { success, fail } = require("../../utils/response")
const fs = require("fs");

exports.list = async (req, res, next) => {
    try {
        const result = await euLocationService.get(req)
        success(res, 200, "eu location retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    euLocationValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await euLocationService.createOrUpdate(req)
            success(res, 200, "eu location created or update successfully", result)
        } catch (error) {
            next(error)
        }
    }
]

exports.exportLocation = async (req, res, next) => {
    try {
        const result = await euLocationService.exportLocation(req)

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