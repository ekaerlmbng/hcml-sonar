// const { streamFile } = require("../utils/sharepoint");
const { streamFile } = require("../utils/webhookSharepoint");
const {fail} = require("../utils/response");

exports.getFileWebhook = async (req, res, next) => {
    try {
        const file = await streamFile(req.body.fileUrl);

        res.setHeader("Content-Type", req.body.mimetype);
        res.setHeader(
            "Content-Disposition",
            `inline; filename="${req.body.name}.${req.body.mimetype}"`
        );

        file.stream.pipe(res);
    } catch (error) {
        console.error(error.message);
        return next(error);
    }
};

exports.getFile = async (req, res, next) => {
    try {
        const { fileId } = req.params;

        const file = await streamFile(fileId);

        res.setHeader("Content-Type", file.mimeType);
        res.setHeader(
            "Content-Disposition",
            `inline; filename="${file.name}"`
        );

        file.stream.pipe(res);
    } catch (error) {
        console.error(error.message);
        return next(error);
    }
};