const validate = require("../../middlewares/validationMiddleware")
const itemNameService = require("../../services/navbar/noteService")
const {noteValidator} = require("../../validators/noteValidator")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await itemNameService.list(req)
        return success(res, 200, "note retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.detail = async (req, res, next) => {
    try {
        const result = await itemNameService.detail(req)
        return success(res, 200, "note retrieved successfully", result)
    } catch (error) {
        return next(error)
    }
}

exports.create = [
    noteValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await itemNameService.create(req)
            return success(res, 200, "note created successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.update = [
    noteValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await itemNameService.update(req)
            return success(res, 200, "note update successfully", result)
        } catch (error) {
            return next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const result = await itemNameService.delete(req)
        return success(res, 200, "note deleted successfully", result)
    } catch (error) {
        return next(error)
    }
}
