const multer = require("multer");

function createUploader(options = {}) {
    const {
        maxSize = 10 * 1024 * 1024,
        allowedFields = {},
    } = options;

    const storage = multer.memoryStorage();

    const fileFilter = (req, file, cb) => {
        const rule = allowedFields[file.fieldname];

        if (!rule) {
            return cb(new Error(`Field ${file.fieldname} is not allowed`), false);
        }

        const types = Array.isArray(rule.type) ? rule.type : [rule.type];

        const isImage = file.mimetype.startsWith("image/");
        const isPdf = file.mimetype === "application/pdf";

        const valid =
            (types.includes("image") && isImage) ||
            (types.includes("pdf") && isPdf) ||
            (types.includes("") || types.includes(undefined)); // allow all kalau kosong

        if (!valid) {
            return cb(
                new Error(`${file.fieldname} must be ${types.join(" or ")}`),
                false
            );
        }

        cb(null, true);
    };

    return multer({
        storage,
        limits: { fileSize: maxSize },
        fileFilter,
    });
}

function requireFiles(req, fieldName) {
    const files = req.files?.[fieldName];


    if (!files || files.length === 0) {
        const err = new Error(`Field ${fieldName} is required`);
        err.statusCode = 422;
        throw err;
    }

    return files;
}

function runUpload(req, res, upload) {
    return new Promise((resolve, reject) => {
        upload(req, res, (err) => {
            if (err) return reject(err);
            resolve();
        });
    });
}

module.exports = {
    createUploader,
    requireFiles,
    runUpload
};