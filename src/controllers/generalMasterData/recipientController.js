const validate = require("../../middlewares/validationMiddleware")
const recipientService = require("../../services/generalMasterData/recipientService")
const {
    recipientValidator,
} = require("../../validators/recipientValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await recipientService.view(req)
        success(res, 200, "recipient retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    recipientValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await recipientService.createOrUpdate(req)
            success(res, 200, "recipient created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
