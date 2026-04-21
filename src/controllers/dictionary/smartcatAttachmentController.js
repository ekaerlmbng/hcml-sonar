const validate = require("../../middlewares/validationMiddleware");
const {uploadFileValidator} = require("../../validators/fileValidator");
const service = require("../../services/dictionary/smartcatAttachmentService");
const validator = require("../../validators/smartcatAttachmentValidator");
const { success, fail } = require("../../utils/response");
const path = require("path");
const fs = require("fs");
const BASE_STORAGE = path.join(__dirname, "../../../storage/cloud");

exports.list = async (req, res, next) => {
    try {
        const result = await service.list(req);
        return success(res, 200, "attachment retrieved", result);
    } catch (e) {
        return next(e);
    }
};

// ===== FOLDER =====
exports.createFolder = [
    validator.createFolder,
    validate,
    async (req, res, next) => {
        try {
            const result = await service.createFolder(req);
            return success(res, 201, "folder created", result);
        } catch (e) {
            return next(e);
        }
    },
];

exports.renameFolder = [
    validator.renameFolder,
    validate,
    async (req, res, next) => {
        try {
            const result = await service.renameFolder(req);
            return success(res, 200, "folder renamed", result);
        } catch (e) {
            return next(e);
        }
    },
];

exports.moveFolder = [
    validator.moveFolder,
    validate,
    async (req, res, next) => {
        try {
            const result = await service.moveFolder(req);
            return success(res, 200, "folder moved", result);
        } catch (e) {
            return next(e);
        }
    },
];

exports.deleteFolder = async (req, res, next) => {
    try {
        const result = await service.deleteFolder(req);
        return success(res, 200, "folder deleted", result);
    } catch (e) {
        return next(e);
    }
};

// ===== FILE =====
exports.uploadFile = [
    uploadFileValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await service.uploadFile(req);
            return success(res, 200, "file uploaded", result);
        } catch (e) {
            return next(e);
        }
    },
];

exports.renameFile = [
    validator.renameFile,
    validate,
    async (req, res, next) => {
        try {
            const result = await service.renameFile(req);
            return success(res, 200, "file renamed", result);
        } catch (e) {
            return next(e);
        }
    },
];

exports.moveFile = [
    validator.moveFile,
    validate,
    async (req, res, next) => {
        try {
            const result = await service.moveFile(req);
            return success(res, 200, "file moved", result);
        } catch (e) {
            return next(e);
        }
    },
];

exports.deleteFile = async (req, res, next) => {
    try {
        const result = await service.deleteFile(req);
        return success(res, 200, "file deleted", result);
    } catch (e) {
        return next(e);
    }
};

exports.previewFile = async (req, res, next) => {
    try {
        const { id } = req.params;

        const file = await service.getFileForPreview(id);

        // 🔗 LINK
        if (file.mime_type === "link") {
            return res.redirect(file.original_filename);
        }

        const filePath = path.join(
            BASE_STORAGE,
            file.folderPath || "",
            file.file_name
        );

        if (!fs.existsSync(filePath)) {
            return fail(res, 404, "File not found in storage");
        }

        res.setHeader("Content-Type", file.mime_type);
        res.setHeader(
            "Content-Disposition",
            `inline; filename="${file.original_filename}"`
        );

        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    } catch (e) {
        return next(e);
    }
};