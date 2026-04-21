const { fail } = require('../utils/response')
const activityLogService = require('../services/activityLogService')

const activityLogMiddleware = async (req, res, next) => {
    try{
        await activityLogService.create(req)
        next()
    } catch (error) {
        return fail(res, 500, error.message)
    }
};

module.exports = activityLogMiddleware