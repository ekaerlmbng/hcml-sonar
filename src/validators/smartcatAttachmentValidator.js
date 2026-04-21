const { body } = require("express-validator");

// ===== FOLDER =====
exports.createFolder = [
    body("folder_name").isString().notEmpty(),
    body("parent_code").isString(),
];

exports.renameFolder = [
    body("folder_name").isString().notEmpty(),
];

exports.moveFolder = [
    body("target_parent_code").isString(),
];

// ===== FILE =====
exports.renameFile = [
    body("file_name").isString().notEmpty(),
];

exports.moveFile = [
    body("target_folder_id").isString(),
];
