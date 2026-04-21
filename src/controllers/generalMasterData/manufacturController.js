const validate = require("../../middlewares/validationMiddleware")
const manufacturService = require("../../services/generalMasterData/manufacturService")
const {
    manufacturValidator,
} = require("../../validators/manufacturValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await manufacturService.view(req)
        success(res, 200, "manufactur retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    manufacturValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await manufacturService.createOrUpdate(req)
            success(res, 200, "manufactur created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
