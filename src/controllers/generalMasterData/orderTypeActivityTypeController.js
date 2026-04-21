const validate = require("../../middlewares/validationMiddleware")
const orderTypeActivityTypeService = require("../../services/generalMasterData/orderTypeActivityTypeService")
const {
    orderTypeActivityTypeValidator,
} = require("../../validators/orderTypeActivityTypeValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await orderTypeActivityTypeService.view(req)
        success(res, 200, "order type activity type retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    orderTypeActivityTypeValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await orderTypeActivityTypeService.createOrUpdate(req)
            success(res, 200, "order type activity type created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
