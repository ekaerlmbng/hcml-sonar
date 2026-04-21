const valuationClassService = require("../../services/generalMasterData/valuationClassService")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await valuationClassService.get(req)
        success(res, 200, "valuation class retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}
