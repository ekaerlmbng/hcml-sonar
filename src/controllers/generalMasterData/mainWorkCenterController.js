const validate = require("../../middlewares/validationMiddleware")
const mainWorkCenterService = require("../../services/generalMasterData/mainWorkCenterService");
const {
    mainWorkCenterValidator,
} = require("../../validators/mainWorkCenterValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await mainWorkCenterService.view(req)
        success(res, 200, "main work center retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    mainWorkCenterValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await mainWorkCenterService.createOrUpdate(req)
            success(res, 200, "main work center created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
