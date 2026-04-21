const validate = require("../../middlewares/validationMiddleware")
const purchasingGroupService = require("../../services/generalMasterData/purchasingGroupService")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await purchasingGroupService.view(req)
        success(res, 200, "purhcaisng group retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = async (req, res, next) => {
    try {
        const result = await purchasingGroupService.createOrUpdate(req)
        success(res, 200, "purhcaisng group created or update successfully", result)
    } catch (error) {
        next(error)
    }
}
