const { Op } = require("sequelize");
const models = require("../../models");
const fs = require("fs");
const path = require("path");

const BASE_STORAGE = path.join(__dirname, "../../../storage/cloud");

// ===== LIST =====
exports.list = async (req) => {
    const { search, folder_id } = req.query;

    const folderWhere = {};
    const fileWhere = {};

    if (search) {
        folderWhere.folder_name = { [Op.iLike]: `%${search}%` };
        fileWhere.file_name = { [Op.iLike]: `%${search}%` };
    }

    if (folder_id) {
        folderWhere.parent_code = folder_id;
        fileWhere.folder_attachment_id = folder_id;
    }

    const folders = await models.FolderAttachment.findAll({ where: folderWhere });
    const files = await models.FileAttachment.findAll({ where: fileWhere });

    return { folders, files };
};

// ===== FOLDER =====
exports.createFolder = async (req) => {
    const { folder_name, parent_code } = req.body;

    // 1️⃣ Cari folder dengan nama mirip (Windows-style)
    const existingFolders = await models.FolderAttachment.findAll({
        where: {
            parent_code,
            folder_name: {
                [Op.iLike]: `${folder_name}%`,
            },
        },
        attributes: ["folder_name"],
    });

    let finalFolderName = folder_name;

    if (existingFolders.length > 0) {
        let maxNumber = 0;

        existingFolders.forEach(({ folder_name: name }) => {
            const regex = new RegExp(`^${folder_name}\\s*\\((\\d+)\\)$`, "i");
            const match = name.match(regex);

            if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) maxNumber = num;
            }

            if (name.toLowerCase() === folder_name.toLowerCase()) {
                maxNumber = Math.max(maxNumber, 0);
            }
        });

        finalFolderName =
            maxNumber === 0
                ? `${folder_name} (1)`
                : `${folder_name} (${maxNumber + 1})`;
    }

    // 2️⃣ Tentukan path parent di storage
    let parentPath = BASE_STORAGE;

    if (parent_code) {
        const parentFolder = await models.FolderAttachment.findByPk(parent_code);
        if (parentFolder) {
            parentPath = path.join(BASE_STORAGE, parentFolder.folder_name);
        }
    }

    const folderPath = path.join(parentPath, finalFolderName);

    // 3️⃣ Buat folder fisik (jika belum ada)
    if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
    }

    // 4️⃣ Simpan ke DB
    return models.FolderAttachment.create(
        {
            folder_name: finalFolderName,
            parent_code,
            created_by: req.user.user_code,
            updated_by: req.user.user_code,
        },
        { auditContext: { req, models } }
    );
};

exports.renameFolder = async (req) => {
    const transaction = await models.sequelize.transaction();

    try {
        const folderId = req.params.id;
        const newFolderName = req.body.folder_name;

        const folder = await models.FolderAttachment.findByPk(folderId, { transaction });
        if (!folder) {
            throw new Error("Folder not found");
        }

        let parentPath = BASE_STORAGE;

        if (folder.parent_code) {
            const parentFolder = await models.FolderAttachment.findByPk(
                folder.parent_code,
                { transaction }
            );
            if (parentFolder) {
                parentPath = path.join(BASE_STORAGE, parentFolder.folder_name);
            }
        }

        const sourcePath = path.join(parentPath, folder.folder_name);

        const siblings = await models.FolderAttachment.findAll({
            where: {
                parent_code: folder.parent_code ?? null,
                id: { [Op.ne]: folderId },
                folder_name: { [Op.iLike]: `${newFolderName}%` },
            },
            attributes: ["folder_name"],
            transaction,
        });

        let finalFolderName = newFolderName;

        if (siblings.length > 0) {
            let maxNumber = 0;

            siblings.forEach(({ folder_name }) => {
                const regex = new RegExp(`^${newFolderName}\\s*\\((\\d+)\\)$`, "i");
                const match = folder_name.match(regex);

                if (match) {
                    const num = parseInt(match[1], 10);
                    if (num > maxNumber) maxNumber = num;
                }

                if (folder_name.toLowerCase() === newFolderName.toLowerCase()) {
                    maxNumber = Math.max(maxNumber, 0);
                }
            });

            finalFolderName =
                maxNumber === 0
                    ? `${newFolderName} (1)`
                    : `${newFolderName} (${maxNumber + 1})`;
        }

        const targetPath = path.join(parentPath, finalFolderName);

        if (fs.existsSync(sourcePath)) {
            if (!fs.existsSync(targetPath)) {
                fs.renameSync(sourcePath, targetPath);
            }
        }
        const [, result] = await models.FolderAttachment.update(
            {
                folder_name: finalFolderName,
                updated_by: req.user.user_code,
            },
            {
                where: { id: folderId },
                individualHooks: true,
                auditContext: { req, models },
                transaction,
            }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

exports.moveFolder = async (req) => {
    const transaction = await models.sequelize.transaction();

    try {
        const folderId = req.params.id;
        const targetParentId = req.body.target_parent_code ?? null;

        // 1️⃣ Ambil folder
        const folder = await models.FolderAttachment.findByPk(folderId, { transaction });
        if (!folder) {
            throw new Error("Folder not found");
        }

        // 2️⃣ Path SAAT INI
        let currentParentPath = BASE_STORAGE;

        if (folder.parent_code) {
            const currentParent = await models.FolderAttachment.findByPk(
                folder.parent_code,
                { transaction }
            );
            if (currentParent) {
                currentParentPath = path.join(BASE_STORAGE, currentParent.folder_name);
            }
        }

        const sourcePath = path.join(currentParentPath, folder.folder_name);

        // 3️⃣ Path TUJUAN
        let targetParentPath = BASE_STORAGE;

        if (targetParentId) {
            const targetParent = await models.FolderAttachment.findByPk(
                targetParentId,
                { transaction }
            );
            if (!targetParent) {
                throw new Error("Target parent folder not found");
            }

            targetParentPath = path.join(BASE_STORAGE, targetParent.folder_name);
        }

        const targetPath = path.join(targetParentPath, folder.folder_name);

        // 4️⃣ Move fisik JIKA ADA
        if (fs.existsSync(sourcePath)) {
            // Hindari overwrite folder existing
            if (fs.existsSync(targetPath)) {
                throw new Error("Target folder already exists in storage");
            }

            fs.renameSync(sourcePath, targetPath);
        }
        // ❗ kalau sourcePath tidak ada → skip filesystem

        // 5️⃣ Update DB (selalu)
        const [, result] = await models.FolderAttachment.update(
            {
                parent_code: targetParentId,
                updated_by: req.user.user_code,
            },
            {
                where: { id: folderId },
                individualHooks: true,
                auditContext: { req, models },
                transaction,
            }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};


exports.deleteFolder = async (req) => {
    const transaction = await models.sequelize.transaction();

    try {
        const folderId = req.params.id;

        // 1️⃣ Ambil folder
        const folder = await models.FolderAttachment.findByPk(folderId, { transaction });
        if (!folder) {
            throw new Error("Folder not found");
        }

        // 2️⃣ Hapus folder fisik (recursive)
        const folderPath = await getFolderPathById(folderId);
        const absolutePath = path.join(BASE_STORAGE, folderPath);

        if (fs.existsSync(absolutePath)) {
            fs.rmSync(absolutePath, { recursive: true, force: true });
        }

        // 3️⃣ Hapus semua file di folder ini (DB)
        await models.FileAttachment.destroy({
            where: { folder_attachment_id: folderId },
            individualHooks: true,
            auditContext: { req, models },
            transaction,
        });

        // 4️⃣ Hapus semua subfolder (recursive DB)
        await models.FolderAttachment.destroy({
            where: { parent_code: folderId },
            individualHooks: true,
            auditContext: { req, models },
            transaction,
        });

        // 5️⃣ Hapus folder utama (DB)
        const result = await models.FolderAttachment.destroy({
            where: { id: folderId },
            individualHooks: true,
            auditContext: { req, models },
            transaction,
        });

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

// ===== FILE =====
exports.uploadFile = async (req) => {
    const folderId = req.query.folder_attachment_id ?? null;

    // ❌ tidak boleh kosong dua-duanya
    if ((!req.files || req.files.length === 0) && !req.body.link) {
        throw new Error("File or link is required");
    }

    // ✅ build folder path (nested)
    const folderPath = folderId ? await getFolderPathById(folderId) : "";
    const targetDir = path.join(BASE_STORAGE, folderPath);

    if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
    }

    const results = [];

    /* =========================
       1️⃣ UPLOAD FILE FISIK
    ========================= */
    if (req.files && req.files.length > 0) {
        for (const file of req.files) {
            const targetPath = path.join(targetDir, file.filename);
            fs.renameSync(file.path, targetPath);

            const saved = await models.FileAttachment.create(
                {
                    folder_attachment_id: folderId,
                    file_name: file.filename,
                    original_filename: file.originalname, // ✅ nama asli
                    file_size: file.size,
                    mime_type: file.mimetype,
                    uploaded_by: req.user.user_code,
                    created_by: req.user.user_code,
                    updated_by: req.user.user_code,
                },
                { auditContext: { req, models } }
            );

            results.push(saved);
        }
    }

    /* =========================
       2️⃣ SIMPAN LINK
    ========================= */
    if (req.body.link && !req.files?.length) {
        const savedLink = await models.FileAttachment.create(
            {
                folder_attachment_id: folderId,
                file_name: req.body.link,
                original_filename: req.body.link,
                file_size: 0,
                mime_type: "link",
                uploaded_by: req.user.user_code,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { auditContext: { req, models } }
        );

        results.push(savedLink);
    }

    return results;
};

exports.renameFile = async (req) => {
    return models.FileAttachment.update(
        {
            original_filename: req.body.file_name,
            updated_by: req.user.user_code,
        },
        {
            where: { id: req.params.id },
            individualHooks: true,
            auditContext: { req, models },
        }
    );
};

exports.moveFile = async (req) => {
    const transaction = await models.sequelize.transaction();

    try {
        const fileId = req.params.id;
        const targetFolderId = req.body.target_folder_id ?? null;

        // 1️⃣ Ambil file
        const file = await models.FileAttachment.findByPk(fileId, { transaction });
        if (!file) throw new Error("File not found");

        if(file.type !== "link"){
            // 2️⃣ Hitung path SOURCE & TARGET (FULL PATH)
            const sourceFolderPath = file.folder_attachment_id
                ? await getFolderPathById(file.folder_attachment_id)
                : "";

            const targetFolderPath = targetFolderId
                ? await getFolderPathById(targetFolderId)
                : "";

            const sourcePath = path.join(
                BASE_STORAGE,
                sourceFolderPath,
                file.file_name
            );

            const targetDir = path.join(BASE_STORAGE, targetFolderPath);
            const targetPath = path.join(targetDir, file.file_name);

            // 3️⃣ Validasi file benar-benar ada
            if (!fs.existsSync(sourcePath)) {
                throw new Error(`Source file not found: ${sourcePath}`);
            }

            // 4️⃣ Pastikan folder tujuan ada
            if (!fs.existsSync(targetDir)) {
                fs.mkdirSync(targetDir, { recursive: true });
            }

            // 5️⃣ Pindahkan file fisik
            fs.renameSync(sourcePath, targetPath);
        }

        // 6️⃣ Update DB
        const [, result] = await models.FileAttachment.update(
            {
                folder_attachment_id: targetFolderId,
                updated_by: req.user.user_code,
            },
            {
                where: { id: fileId },
                individualHooks: true,
                auditContext: { req, models },
                transaction,
            }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

exports.deleteFile = async (req) => {
    const transaction = await models.sequelize.transaction();

    try {
        const fileId = req.params.id;

        // 1️⃣ Ambil data file
        const file = await models.FileAttachment.findByPk(fileId, { transaction });
        if (!file) {
            throw new Error("File not found");
        }

        // 2️⃣ Hitung path fisik file
        const folderPath = file.folder_attachment_id
            ? await getFolderPathById(file.folder_attachment_id)
            : "";

        const filePath = path.join(BASE_STORAGE, folderPath, file.file_name);

        // 3️⃣ Hapus file fisik (jika ada)
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // 4️⃣ Hapus record DB (trigger audit hook)
        const result = await models.FileAttachment.destroy({
            where: { id: fileId },
            individualHooks: true,
            auditContext: { req, models },
            transaction,
        });

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

exports.getFileForPreview = async (fileId) => {
    const file = await models.FileAttachment.findByPk(fileId);

    if (!file) {
        throw new Error("File not found");
    }

    // build folder path kalau ada folder_attachment_id
    let folderPath = "";

    if (file.folder_attachment_id) {
        folderPath = await getFolderPathById(file.folder_attachment_id);
    }

    return {
        ...file.toJSON(),
        folderPath, // 🔑 FULL PATH: "Finance/Invoice"
    };
};

async function getFolderPathById(folderId) {
    const names = [];
    let currentId = folderId;

    while (currentId) {
        const folder = await models.FolderAttachment.findByPk(currentId);
        if (!folder) throw new Error("Folder not found");

        names.unshift(folder.folder_name); // prepend
        currentId = folder.parent_code;    // naik ke parent
    }

    // hasil: ["Finance", "Invoice"] -> "Finance/Invoice"
    return path.join(...names);
}
