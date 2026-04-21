const validate = require("../../middlewares/validationMiddleware")
const characteristicsService = require("../../services/dictionary/characteristicService")
const {characteristicValidator} = require("../../validators/characteristicValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await characteristicsService.list(req)
        return success(res, 200, "characteristics retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.detail = async (req, res, next) => {
    try {
        const result = await characteristicsService.detail(req)
        return success(res, 200, "characteristics retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    characteristicValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await characteristicsService.create(req)
            return success(res, 200, "characteristics created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.update = [
    characteristicValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await characteristicsService.update(req)
            return success(res, 200, "characteristics update successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await characteristicsService.delete(req)
        return success(res, 200, "characteristics deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
