const path = require('path');
const fs = require("fs");

function writeErrorLog(error, req = null) {
    const logDir = path.join(process.cwd(), 'logs');

    // Buat folder logs kalau belum ada
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, {recursive: true});
    }

    const logFile = path.join(logDir, 'error.log');

    const logMessage = `
==================================================
Time      : ${new Date().toISOString()}
Message   : ${error.message}
Stack     : ${error.stack}
${req ? `Method    : ${req.method}` : ''}
${req ? `URL       : ${req.originalUrl}` : ''}
${req ? `Body      : ${JSON.stringify(req.body)}` : ''}
==================================================
`;

    fs.appendFileSync(logFile, logMessage);
}

module.exports = writeErrorLog;