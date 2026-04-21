const { body } = require("express-validator")

const sapSyncTaskValidator = [
    body("sap_sync").isString().notEmpty().withMessage("SAP Sync is required"),
    body("connection_code").isString().notEmpty().withMessage("Connection Code is required"),
    body("key").isString().notEmpty().withMessage("Key is required"),
]

module.exports = {
    sapSyncTaskValidator,
}
