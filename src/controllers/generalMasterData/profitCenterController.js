const profitCenterService = require("../../services/generalMasterData/profitCenterService")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await profitCenterService.get(req)
        success(res, 200, "profit center retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}
