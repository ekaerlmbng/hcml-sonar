const validate = require("../../../middlewares/validationMiddleware")
const itemNameColloquialService = require("../../../services/dictionary/standardItemName/itemNameColloquialService")
const {itemNameColloquialValidator} = require("../../../validators/itemNameColloquialValidator")
const { success, fail } = require("../../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await itemNameColloquialService.list(req)
        return success(res, 200, "item name colloquial retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    itemNameColloquialValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await itemNameColloquialService.create(req)
            return success(res, 200, "item name colloquial created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await itemNameColloquialService.delete(req)
        return success(res, 200, "item name colloquial deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
