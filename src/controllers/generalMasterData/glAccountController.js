const validate = require("../../middlewares/validationMiddleware")
const glAccountService = require("../../services/generalMasterData/glAccountService")
const {
    glAccountValidator,
} = require("../../validators/glAccountValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await glAccountService.view(req)
        success(res, 200, "gl account retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    glAccountValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await glAccountService.createOrUpdate(req)
            success(res, 200, "gl account created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
