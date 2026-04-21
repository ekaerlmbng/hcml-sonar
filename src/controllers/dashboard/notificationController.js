const notificationService = require('../../services/dashboard/notificationService')
const { success, fail } = require('../../utils/response');

exports.get = async (req, res, next) => {
    try{
        const result = await notificationService.get(req)
        success(res, 200, "notification retrieved successfully", result);
    } catch (error){
        next(error);
    }
};

exports.read = async (req, res, next) => {
    try{
        const result = await notificationService.read(req)
        success(res, 200, "Notification read successfully", result);
    } catch (error){
        next(error);
    }
}

exports.readAll = async (req, res, next) => {
    try{
        const result = await notificationService.readAll(req)
        var message = "all notifications have been read"
        if(result){
            message = "Notification read all successfully"
        }
        success(res, 200, message, result);
    } catch (error){
        next(error);
    }
}

exports.detail = async (req, res, next) => {
    try{
        const result = await notificationService.getByID(req)
        success(res, 200, "notification retrieved successfully", result);
    } catch (error){
        next(error);
    }
}