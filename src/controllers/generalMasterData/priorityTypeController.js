const validate = require("../../middlewares/validationMiddleware")
const priorityTypeService = require("../../services/generalMasterData/priorityTypeService")
const {
    priorityTypeValidator,
} = require("../../validators/priorityTypeValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await priorityTypeService.view(req)
        success(res, 200, "priority type retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    priorityTypeValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await priorityTypeService.createOrUpdate(req)
            success(res, 200, "priority type created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
