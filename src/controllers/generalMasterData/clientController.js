const validate = require("../../middlewares/validationMiddleware")
const clientService = require("../../services/generalMasterData/clientService")
const {
    clientValidator,
} = require("../../validators/clientValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await clientService.view(req)
        return success(res, 200, "client retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    clientValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await clientService.create(req)
            return success(res, 200, "client created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.update = [
    clientValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await clientService.update(req)
            return success(res, 200, "client update successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await clientService.delete(req)
        return success(res, 200, "client deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
