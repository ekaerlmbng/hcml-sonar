const validate = require("../../middlewares/validationMiddleware");
const characteristicItemNameService = require("../../services/dictionary/characteristicItemNameService");
const {
    characteristicItemNameValidator,
    characteristicItemNameValueValidator,
    characteristicItemNameBulkValidator,
    characteristicItemNameValueBulkValidator
} = require("../../validators/characteristicItemNameValidator");
const { success, fail } = require("../../utils/response");

/* =========================================================
   CHARACTERISTIC ITEM NAME
========================================================= */

exports.list = async (req, res, next) => {
    try {
        const result = await characteristicItemNameService.list(req);
        return success(res, 200, "characteristic item name retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.create = [
    characteristicItemNameValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await characteristicItemNameService.create(req);
            return success(res, 200, "characteristic item name created successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.update = [
    characteristicItemNameBulkValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await characteristicItemNameService.update(req);
            return success(res, 200, "characteristic item name updated successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.detail = async (req, res, next) => {
    try {
        const result = await characteristicItemNameService.detail(req);
        return success(res, 200, "characteristic item name retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.delete = async (req, res, next) => {
    try {
        const result = await characteristicItemNameService.delete(req);
        return success(res, 200, "characteristic item name deleted successfully", result);
    } catch (error) {
        return next(error);
    }
};

/* =========================================================
   CHARACTERISTIC ITEM NAME VALUE
========================================================= */

exports.listValues = async (req, res, next) => {
    try {
        const result = await characteristicItemNameService.listValues(req);
        return success(res, 200, "characteristic item name values retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.createValue = [
    characteristicItemNameValueValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await characteristicItemNameService.createValue(req);
            return success(res, 201, "characteristic item name value created successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.updateValue = [
    characteristicItemNameValueBulkValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await characteristicItemNameService.updateValue(req);
            return success(res, 200, "characteristic item name value updated successfully", result);
        } catch (error) {
            return next(error);
        }
    },
];

exports.detailValue = async (req, res, next) => {
    try {
        const result = await characteristicItemNameService.detailValue(req);
        return success(res, 200, "characteristic item name value retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};

exports.deleteValue = async (req, res, next) => {
    try {
        const result = await characteristicItemNameService.deleteValue(req);
        return success(res, 200, "characteristic item name value deleted successfully", result);
    } catch (error) {
        return next(error);
    }
};
