const validate = require("../../middlewares/validationMiddleware")
const wbsElementService = require("../../services/generalMasterData/wbsElementService")
const {
    wbsElementValidator,
} = require("../../validators/wbsElementValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await wbsElementService.view(req)
        success(res, 200, "wbs element retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    wbsElementValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await wbsElementService.createOrUpdate(req)
            success(res, 200, "wbs element created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
