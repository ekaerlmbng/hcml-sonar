const validate = require("../../middlewares/validationMiddleware")
const abbreviationService = require("../../services/dictionary/abbreviationService")
const {abbreviationValidator} = require("../../validators/abbreviationValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await abbreviationService.list(req)
        return success(res, 200, "abbreviations retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.detail = async (req, res, next) => {
    try {
        const result = await abbreviationService.detail(req)
        return success(res, 200, "abbreviations retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    abbreviationValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await abbreviationService.create(req)
            return success(res, 200, "abbreviations created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.update = [
    abbreviationValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await abbreviationService.update(req)
            return success(res, 200, "abbreviations update successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await abbreviationService.delete(req)
        return success(res, 200, "abbreviations deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
