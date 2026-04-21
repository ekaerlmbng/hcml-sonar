const validate = require("../../middlewares/validationMiddleware")
const materialGroupService = require("../../services/generalMasterData/materialGroupService")
const {
    materialGroupValidator,
} = require("../../validators/materialGroupValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await materialGroupService.get(req)
        success(res, 200, "material group retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    materialGroupValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await materialGroupService.createOrUpdate(req)
            success(
                res,
                200,
                "material group created or update successfully",
                result
            )
        } catch (error) {
            next(error)
        }
    },
]
