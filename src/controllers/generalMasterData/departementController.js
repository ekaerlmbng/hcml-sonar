const validate = require("../../middlewares/validationMiddleware")
const departementService = require("../../services/generalMasterData/departementService")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await departementService.view(req)
        success(res, 200, "departement retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = async (req, res, next) => {
    try {
        const result = await departementService.createOrUpdate(req)
        success(res, 200, "departement created or update successfully", result)
    } catch (error) {
        next(error)
    }
}
