const validate = require("../../middlewares/validationMiddleware")
const orderTypeService = require("../../services/generalMasterData/orderTypeService")
const {
    orderTypeValidator,
} = require("../../validators/orderTypeValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await orderTypeService.view(req)
        success(res, 200, "order type retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    orderTypeValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await orderTypeService.createOrUpdate(req)
            success(res, 200, "order type created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
