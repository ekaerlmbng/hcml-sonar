const subMenuService = require("../../../services/generalSettings/manageMenu/subMenuService")
const { success, fail } = require("../../../utils/response")

exports.get = async (req, res, next) => {
    try {
        const result = await subMenuService.getAllSubMenu(req)
        success(res, 200, "sub menu retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.updateStatus = async (req, res, next) => {
    try {
        const result = await subMenuService.updateStatus(req)
        success(res, 200, "status sub menu updated successfully", result)
    } catch (error) {
        next(error)
    }
}
