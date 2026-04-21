const menuService = require("../../../services/generalSettings/manageMenu/menuService")
const { success, fail } = require("../../../utils/response")

exports.get = async (req, res, next) => {
    try {
        const result = await menuService.getAllMenu(req)
        success(res, 200, "menu retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.updateStatus = async (req, res, next) => {
    try {
        const result = await menuService.updateStatus(req)
        success(res, 200, "status menu updated successfully", result)
    } catch (error) {
        next(error)
    }
}
