const validate = require("../../middlewares/validationMiddleware");
const natoService = require("../../services/dictionary/natoService");
const { natoValidator } = require("../../validators/natoValidator");
const { success, fail } = require("../../utils/response");

exports.list = async (req, res, next) => {
    try {
        const result = await natoService.list(req);
        return success(res, 200, "nato retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.detail = async (req, res, next) => {
    try {
        const result = await natoService.detail(req);
        return success(res, 200, "nato retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.create = [
    natoValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await natoService.create(req);
            return success(res, 200, "nato created successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.update = [
    natoValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await natoService.update(req);
            return success(res, 200, "nato updated successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.delete = async (req, res, next) => {
    try {
        const result = await natoService.delete(req);
        return success(res, 200, "nato deleted successfully", result);
    } catch (error) {
        return next(error);
    }
};
