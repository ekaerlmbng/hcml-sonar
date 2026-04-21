const validate = require("../../middlewares/validationMiddleware")
const priorityService = require("../../services/generalMasterData/priorityService")
const {
    priorityValidator,
} = require("../../validators/priorityValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await priorityService.view(req)
        success(res, 200, "priority retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    priorityValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await priorityService.createOrUpdate(req)
            success(res, 200, "priority created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
