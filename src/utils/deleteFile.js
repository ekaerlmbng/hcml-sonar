const fs = require("fs");
const path = require("path");

const deleteFileIfExists = (filePath) => {
    if (!filePath) return;

    const fullPath = path.join(process.cwd(), filePath);
    if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
    }
};

module.exports = { deleteFileIfExists };