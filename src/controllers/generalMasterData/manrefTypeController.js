const manrefTypeService = require("../../services/generalMasterData/manrefTypeService")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await manrefTypeService.get(req)
        success(res, 200, "manref type retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}
