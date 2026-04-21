const sourceTypeService = require("../../services/generalMasterData/sourceTypeService")
const { success, fail } = require("../../utils/response")

exports.list = async (req, res, next) => {
    try {
        const result = await sourceTypeService.get(req)
        success(res, 200, "source type retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}
