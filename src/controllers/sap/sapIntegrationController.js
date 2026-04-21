const validate = require("../../middlewares/validationMiddleware")
const sapIntegrationService = require("../../services/sap/sapIntegrationService")
const { success, fail } = require("../../utils/response")


exports.execute = async (req, res, next) => {
    try {
        const result = await sapIntegrationService.execute(req)
        success(res, 200, "sap integration successfully", result)
    } catch (error) {
        next(error)
    }
}
