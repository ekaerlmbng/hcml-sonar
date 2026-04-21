const validate = require("../../middlewares/validationMiddleware")
const euManufacturerService = require('../../services/itemCatalog/euManufacturerService')
const {euManufacturerValidator} = require("../../validators/euManufacturerValidator")
const { success, fail } = require("../../utils/response")
const euPlantService = require("../../services/itemCatalog/euPlantService");
const fs = require("fs");

exports.list = async (req, res, next) => {
    try {
        const result = await euManufacturerService.get(req)
        success(res, 200, "eu manufacturer retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    euManufacturerValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await euManufacturerService.createOrUpdate(req)
            success(res, 200, "eu manufacturer created or update successfully", result)
        } catch (error) {
            next(error)
        }
    }
]

exports.exportManufacturer = async (req, res, next) => {
    try {
        const result = await euManufacturerService.exportManufacturer(req)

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