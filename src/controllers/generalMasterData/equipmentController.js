const validate = require("../../middlewares/validationMiddleware")
const equipmentService = require("../../services/generalMasterData/equipmentService")
const {
    equipmentValidator,
} = require("../../validators/equipmentValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await equipmentService.view(req)
        success(res, 200, "equipment retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    equipmentValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await equipmentService.createOrUpdate(req)
            success(res, 200, "equipment created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
