const validate = require("../../middlewares/validationMiddleware")
const plantService = require("../../services/generalMasterData/plantService")
const { plantValidator } = require("../../validators/plantValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await plantService.get(req)
        success(res, 200, "plant retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    plantValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await plantService.createOrUpdate(req)
            success(res, 200, "plant created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
