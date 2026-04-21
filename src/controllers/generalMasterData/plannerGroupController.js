const validate = require("../../middlewares/validationMiddleware")
const plannerGroupService = require("../../services/generalMasterData/plannerGroupService")
const {
    plannerGroupValidator,
} = require("../../validators/plannerGroupValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await plannerGroupService.view(req)
        success(res, 200, "planner group retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    plannerGroupValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await plannerGroupService.createOrUpdate(req)
            success(res, 200, "planner group created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
