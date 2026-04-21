const validate = require("../../middlewares/validationMiddleware")
const costCenterService = require("../../services/generalMasterData/costCenterService")
const {
    costCenterValidator,
} = require("../../validators/costCenterValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await costCenterService.view(req)
        success(res, 200, "cost center retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    costCenterValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await costCenterService.createOrUpdate(req)
            success(res, 200, "cost center created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
