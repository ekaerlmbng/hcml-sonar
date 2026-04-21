const validate = require("../../middlewares/validationMiddleware")
const functionalLocationService = require("../../services/generalMasterData/functionalLocationService")
const {
    functionalLocationValidator,
} = require("../../validators/functionalLocationValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await functionalLocationService.view(req)
        success(res, 200, "functional location retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    functionalLocationValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await functionalLocationService.createOrUpdate(req)
            success(res, 200, "functional location created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
