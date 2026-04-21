const validate = require("../../../middlewares/validationMiddleware")
const itemNameService = require("../../../services/dictionary/standardItemName/itemNameService")
const {itemNameValidator} = require("../../../validators/itemNameValidator")
const { success, fail } = require("../../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await itemNameService.list(req)
        return success(res, 200, "item name retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.detail = async (req, res, next) => {
    try {
        const result = await itemNameService.detail(req)
        return success(res, 200, "item name retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    itemNameValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await itemNameService.create(req)
            return success(res, 200, "item name created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.update = [
    itemNameValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await itemNameService.update(req)
            return success(res, 200, "item name update successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await itemNameService.delete(req)
        return success(res, 200, "item name deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
