const validate = require("../../middlewares/validationMiddleware")
const euColloquialService = require('../../services/itemCatalog/euColloquialService')
const {euColloquialValidator} = require("../../validators/euColloquialValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await euColloquialService.get(req)
        success(res, 200, "eu colloquial retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    euColloquialValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await euColloquialService.createOrUpdate(req)
            success(res, 200, "eu colloquial created or update successfully", result)
        } catch (error) {
            next(error)
        }
    }
]