const validate = require("../../../middlewares/validationMiddleware")
const itemNameMaterialTypeService = require("../../../services/dictionary/standardItemName/itemNameMaterialTypeService")
const {itemNameMaterialTypeValidator} = require("../../../validators/itemNameMaterialTypeValidator")
const { success, fail } = require("../../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await itemNameMaterialTypeService.list(req)
        return success(res, 200, "item name material type retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    itemNameMaterialTypeValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await itemNameMaterialTypeService.create(req)
            return success(res, 200, "item name material type created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await itemNameMaterialTypeService.delete(req)
        return success(res, 200, "item name material type deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
