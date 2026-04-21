const validate = require("../../middlewares/validationMiddleware")
const materialTypeService = require("../../services/generalMasterData/materialTypeService")
const { materialTypeValidator } = require("../../validators/materialTypeValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await materialTypeService.get(req)
        success(res, 200, "material type retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    materialTypeValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await materialTypeService.createOrUpdate(req)
            success(
                res,
                200,
                "material type created or update successfully",
                result
            )
        } catch (error) {
            next(error)
        }
    },
]
