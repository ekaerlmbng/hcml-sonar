const validate = require("../../middlewares/validationMiddleware")
const mrpTypeService = require("../../services/generalMasterData/mrpTypeService")
const {
    mrpTypeValidator,
} = require("../../validators/mrpTypeValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await mrpTypeService.view(req)
        success(res, 200, "order type retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    mrpTypeValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await mrpTypeService.createOrUpdate(req)
            success(res, 200, "order type created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
