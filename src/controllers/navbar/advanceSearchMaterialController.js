const validate = require("../../middlewares/validationMiddleware")
const advanceSearchMaterialService = require("../../services/navbar/advanceSearchMaterialService")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await advanceSearchMaterialService.list(req)
        return success(res, 200, "material retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.detail = async (req, res, next) => {
    try {
        const result = await advanceSearchMaterialService.detail(req)
        return success(res, 200, "material detail retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}