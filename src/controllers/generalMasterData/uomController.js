const validate = require("../../middlewares/validationMiddleware")
const uomService = require("../../services/generalMasterData/uomService")
const { uomValidator } = require("../../validators/uomValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await uomService.get(req)
        success(res, 200, "uom retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    uomValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await uomService.createOrUpdate(req)
            success(res, 200, "uom created or update successfully", result)
        } catch (error) {
            next(error)
        }
    },
]
