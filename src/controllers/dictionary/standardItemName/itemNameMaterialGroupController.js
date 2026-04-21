const validate = require("../../../middlewares/validationMiddleware")
const itemNameMaterialGroupService = require("../../../services/dictionary/standardItemName/itemNameMaterialGroupService")
const {itemNameMaterialGroupValidator} = require("../../../validators/itemNameMaterialGroupValidator")
const { success, fail } = require("../../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await itemNameMaterialGroupService.list(req)
        return success(res, 200, "item name material group retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    itemNameMaterialGroupValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await itemNameMaterialGroupService.create(req)
            return success(res, 200, "item name material group created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await itemNameMaterialGroupService.delete(req)
        return success(res, 200, "item name material group deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
