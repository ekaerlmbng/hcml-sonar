const validate = require("../../middlewares/validationMiddleware")
const activityTypeService = require("../../services/generalMasterData/activityTypeService")
const {
    activityTypeValidator,
} = require("../../validators/activityTypeValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await activityTypeService.view(req)
        success(res, 200, "activity type retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    activityTypeValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await activityTypeService.createOrUpdate(req)
            success(res, 200, "activity type created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
