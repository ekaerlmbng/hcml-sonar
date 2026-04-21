const permissionService = require("../services/permissionService")
const { success, fail } = require("../utils/response")

exports.getAllPermission = async (req, res, next) => {
    try {
        const result = await permissionService.getAllPermision()
        success(res, 200, "permission retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}
