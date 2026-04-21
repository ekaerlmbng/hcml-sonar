const validate = require("../../middlewares/validationMiddleware")
const plantLocationService = require("../../services/generalMasterData/plantLocationService")
const {
    plantLocationValidator,
} = require("../../validators/plantLocationValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await plantLocationService.get(req)
        success(res, 200, "plant location retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.updateUnloadingPoint = async (req, res, next) => {
    try {
        const result = await plantLocationService.updateUnloadingPoint(req)
        success(res, 200, "Update unloading point successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    plantLocationValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await plantLocationService.createOrUpdate(req)
            success(
                res,
                200,
                "plant location created or update successfully",
                result
            )
        } catch (error) {
            next(error)
        }
    },
]
