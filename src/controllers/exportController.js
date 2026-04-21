const exportService = require("../services/exportService");
const {fail} = require("../utils/response");
const fs = require("fs");

exports.exportMasterData = async (req, res, next) => {
    try {
        const result = await exportService.exportMasterData(req)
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
}