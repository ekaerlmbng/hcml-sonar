const requestListService = require("../../services/requestPool/requestListService");
const { success, fail } = require("../../utils/response");
const fs = require("fs");

exports.list = async (req, res, next) => {
    try {
        const result = await requestListService.list(req);
        return success(res, 200, "Request List retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};
exports.detail = async (req, res, next) => {
    try {
        const result = await requestListService.detail(req);
        return success(res, 200, "Request List retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};
exports.countingStatus = async (req, res, next) => {
    try {
        const result = await requestListService.countByStatus(req);
        return success(res, 200, "Request List counting retrieved successfully", result);
    } catch (error) {
        return next(error);
    }
};
exports.exportExcel = async (req, res, next) => {
    try {
        const result = await requestListService.exportExcel(req)
        res.download(result, (err) => {
            if (err) {
                fail(res, 500, "Failed to download file excel : " + err.message)
            } else {
                fs.unlinkSync(result);
            }
        });
    } catch (error) {
        next(error)
    }

    if (req.file) {
        fs.unlinkSync(req.file.path)
    }
};

exports.getDepartement = async (req, res, next) => {
    try {
        const filePath = await requestListService.listDepartement(req);
        return success(res, 200, "Departement List retrieved successfully", filePath);
    } catch (error) {
        return next(error);
    }
};