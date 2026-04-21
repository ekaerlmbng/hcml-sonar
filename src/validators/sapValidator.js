const { body } = require("express-validator")

const sapConnectionValidator = [
    body("connection_code")
        .isString()
        .notEmpty()
        .withMessage("Connection Code is required"),
    body("description")
        .isString()
        .notEmpty()
        .withMessage("Description is required"),
    body("ashost").isString().notEmpty().withMessage("AS Host is required"),
    body("sysnr")
        .isInt()
        .notEmpty()
        .withMessage("System Number is required and should be an integer"),
    body("client")
        .isInt()
        .notEmpty()
        .withMessage("Client is required and should be an integer"),
    body("username").isString().notEmpty().withMessage("Username is required"),
    body("password").isString().notEmpty().withMessage("Password is required"),
    body("saprouter")
        .optional()
        .isString()
        .withMessage("SAP Router should be a string"),
    body("default")
        .optional()
        .isInt({ min: 1, max: 1 })
        .withMessage("Default can be null or 1 if provided"),
]

const updateDefaultSapConnectionValidator = [
    body("default")
        .optional()
        .isInt({ min: 1, max: 1 })
        .withMessage("Default can be null or 1 if provided"),
]

const sapSyncValidator = [
    body("sap_sync")
        .isString()
        .withMessage("SAP Sync is required")
        .matches(/^[A-Z0-9_]+$/)
        .withMessage(
            "SAP Sync must be uppercase, use underscores, and may contain numbers (no spaces)"
        ),
    body("sap_sync_name")
        .isString()
        .notEmpty()
        .withMessage("SAP Sync Name is required"),
    body("function_type")
        .isString()
        .notEmpty()
        .withMessage("Function Type is required"),
    body("function").isString().notEmpty().withMessage("Function is required"),
]

const updateSapSyncValidator = [
    body("sap_sync_name")
        .isString()
        .notEmpty()
        .withMessage("SAP Sync Name is required"),
    body("function_type")
        .isString()
        .notEmpty()
        .withMessage("Function Type is required"),
    body("function").isString().notEmpty().withMessage("Function is required"),
]

const sapSyncParamValidator = [
    body("sap_sync_param")
        .isString()
        .withMessage("SAP Sync Param is required")
        .matches(/^[A-Z0-9_]+$/)
        .withMessage(
            "SAP Sync param must be uppercase, use underscores, and may contain numbers (no spaces)"
        ),
    body("param_type")
        .isString()
        .notEmpty()
        .withMessage("Param Type is required"),
    body("data_type")
        .isString()
        .notEmpty()
        .withMessage("Data Type is required"),
    body("source_type")
        .isString()
        .optional()
        .withMessage("Sap Ref is required"),
    body("source").isString().optional().withMessage("Sap Ref is required"),
    body("source_key").isString().optional().withMessage("Sap Ref is required"),
    body("sap_ref").isString().notEmpty().withMessage("Sap Ref is required"),
    body("sap_key").isString().notEmpty().withMessage("Sap Key is required"),
]

const updateSapSyncParamValidator = [
    body("param_type")
        .isString()
        .notEmpty()
        .withMessage("Param Type is required"),
    body("data_type")
        .isString()
        .notEmpty()
        .withMessage("Data Type is required"),
    body("source_type")
        .isString()
        .optional()
        .withMessage("Source type is required"),
    body("source").isString().optional().withMessage("Source is required"),
    body("source_key")
        .isString()
        .optional()
        .withMessage("Source key is required"),
    body("sap_ref").isString().notEmpty().withMessage("Sap Ref is required"),
    body("sap_key").isString().notEmpty().withMessage("Sap Key is required"),
]

const sapSyncParamMappingValidator = [
    body("data_type")
        .isString()
        .notEmpty()
        .withMessage("Data Type is required"),
    body("source_column")
        .isString()
        .notEmpty()
        .withMessage("Source column is required"),
    body("sap_column")
        .isString()
        .notEmpty()
        .withMessage("Sap column is required"),
]

module.exports = {
    sapConnectionValidator,
    updateDefaultSapConnectionValidator,
    sapSyncValidator,
    updateSapSyncValidator,
    sapSyncParamValidator,
    updateSapSyncParamValidator,
    sapSyncParamMappingValidator,
}
