const { fail } = require("../utils/response");

const fs = require("fs");
const path = require("path");

const errorHandler = (err, req, res, next) => {
    const logFilePath = path.join(__dirname, "../../error_log.txt");
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] Global Error Handler caught an error:\n${err.stack || err}\n\n`;

    fs.appendFile(logFilePath, logMessage, (fsErr) => {
        if (fsErr) console.error("Failed to write to error_log.txt:", fsErr);
    });

    const isDev = process.env.NODE_ENV === "development";
    const statusCode = err.statusCode || 500;

    let message = err.message;
    if (statusCode === 500 && !isDev) {
        message = "Internal Server Error";
    }

    fail(res, statusCode, message, err.data || null);
};

module.exports = errorHandler;
