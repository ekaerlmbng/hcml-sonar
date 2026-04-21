const validate = require("../../middlewares/validationMiddleware")
const companyService = require("../../services/generalMasterData/companyService")
const {
    companyValidator,
} = require("../../validators/companyValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await companyService.view(req)
        return success(res, 200, "company retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.detail = async (req, res, next) => {
    try {
        const result = await companyService.detail(req)
        return success(res, 200, "company retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    companyValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await companyService.create(req)
            return success(res, 200, "company created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.update = [
    companyValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await companyService.update(req)
            return success(res, 200, "company update successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await companyService.delete(req)
        return success(res, 200, "company deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
