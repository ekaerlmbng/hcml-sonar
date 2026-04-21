const { fail } = require('../utils/response');
const userService = require('../services/userService');

const permissionMiddleware = (requiredPermissions) => {
    return async (req, res, next) => {
        const user = await userService.getListRolePermission(req.user.user_code)

        // const hasPermissions = (requiredPermissions in user.userHasPermissions);
        const hasPermissions = requiredPermissions.some(permission =>
            user.userHasPermissions && user.userHasPermissions.hasOwnProperty(permission)
        );

        if (!hasPermissions) return fail(res, 403, "Access denied");

        next();
    };
};

module.exports = permissionMiddleware;