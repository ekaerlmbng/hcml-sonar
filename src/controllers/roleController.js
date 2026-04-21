const roleService = require("../services/roleService")
const { success, fail } = require("../utils/response")
const {
    roleValidator,
    copyRoleValidator,
} = require("../validators/roleValidator")
const validate = require("../middlewares/validationMiddleware")

exports.getAllRole = async (req, res, next) => {
    try {
        const result = await roleService.getAllRolePagination(req)
        success(res, 200, "role retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createRole = [
    roleValidator,
    validate,
    async (req, res, next) => {
        try {
            const role = await roleService.createRole(req)
            success(res, 200, "Role created successfully", role)
        } catch (error) {
            next(error)
        }
    },
]

exports.getRole = async (req, res, next) => {
    try {
        const role = await roleService.getRoleByCode(req.params.code)

        const roleJson = role.toJSON()
        const newRole = {
            ...roleJson,
            permissions: roleJson.permissions.map((permission) => {
                const { RoleHasPermission, ...rest } = permission
                return rest
            }),
        }
        success(res, 200, "role retrieved successfully", newRole)
    } catch (error) {
        next(error)
    }
}

exports.updateRole = [
    roleValidator,
    validate,
    async (req, res, next) => {
        try {
            const role = await roleService.updateRole(req)
            success(res, 200, "Role updated successfully", role)
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteRole = async (req, res, next) => {
    try {
        const result = await roleService.deleteRole(req)
        success(res, 200, result.message, null)
    } catch (error) {
        next(error)
    }
}

exports.copyRole = async (req, res, next) => {
    try {
        const result = await roleService.copyRole(req)
        success(res, 200, "Role copied successfully", result)
    } catch (error) {
        next(error)
    }
}
