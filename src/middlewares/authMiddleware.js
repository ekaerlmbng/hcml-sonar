const jwt = require("jsonwebtoken");
const { fail } = require("../utils/response");
const userCache = require("../utils/userCache");

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return fail(res, 401, "Token is not provided");
        }

        const parts = authHeader.split(" ");

        if (parts.length !== 2 || parts[0] !== "Bearer") {
            return fail(res, 401, "Invalid authorization format");
        }

        const token = parts[1];
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        req.token = token;

        const userCacheToken = await userCache.getUserCache(req.user.user_code)

        if (userCacheToken.token_version !== req.user.token_version) {
            return fail(res, 401, "Token has been revoked");
        }

        return next();
    } catch (err) {
        return fail(res, 401, "Invalid or expired token");
    }
};

module.exports = authMiddleware;