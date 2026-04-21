const multer = require("multer");
const path = require("path");
const fs = require("fs");

const TMP_UPLOAD_PATH = path.join(__dirname, "../../storage/tmp");

if (!fs.existsSync(TMP_UPLOAD_PATH)) {
    fs.mkdirSync(TMP_UPLOAD_PATH, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, TMP_UPLOAD_PATH); // 🔥 JANGAN LOGIC DI SINI
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const base = path.basename(file.originalname, ext);
        cb(null, `${base}-${Date.now()}${ext}`);
    },
});

module.exports = multer({ storage });
