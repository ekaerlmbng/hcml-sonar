const { success, fail } = require("../utils/response")
const transactionLogService = require("../services/transactionLogService")

exports.view = async (req, res, next) => {
    try {
        const result = await transactionLogService.view(req)
        success(res, 200, "transaction log retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.export = async (req, res, next) => {
    try {
        const result = await transactionLogService.export(req, res)
        res.setHeader('Content-Disposition', 'attachment; filename="data.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Length', result.length);
        return res.end(result)
    } catch (error) {
        next(error)
    }
}

exports.create = async (req, res, next) => {
    try {
        const result = await transactionLogService.create(req)
        success(res, 200, "transaction log retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.woTracking = async (req, res, next) => {
    try {
        const result = await transactionLogService.woTracking(req)
        success(res, 200, "wo tracking retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.mcrTracking = async (req, res, next) => {
    try {
        const result = await transactionLogService.mcrTracking(req)
        success(res, 200, "mcr tracking retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}