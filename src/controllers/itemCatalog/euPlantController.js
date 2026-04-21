const validate = require("../../middlewares/validationMiddleware")
const euPlantService = require('../../services/itemCatalog/euPlantService')
const {euPlantValidator} = require("../../validators/euPlantValidator")
const { success, fail } = require("../../utils/response")
const euMaterialService = require("../../services/itemCatalog/euMaterialService");
const fs = require("fs");

exports.list = async (req, res, next) => {
    try {
        const result = await euPlantService.get(req)
        success(res, 200, "eu plant retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    euPlantValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await euPlantService.createOrUpdate(req)
            success(res, 200, "eu plant created or update successfully", result)
        } catch (error) {
            next(error)
        }
    }
]

exports.exportPlant = async (req, res, next) => {
    try {
        const result = await euPlantService.exportPlant(req)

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