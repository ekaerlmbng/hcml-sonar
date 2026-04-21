const { success, fail } = require("../../../utils/response")
const taskMenuService = require("../../../services/generalSettings/workflowApproval/taskMenuService")
const validate = require("../../../middlewares/validationMiddleware")
const {
    createTaskMenuValidator,
    updateTaskMenuValidator,
} = require("../../../validators/taskMenuValidator")

exports.list = async (req, res, next) => {
    try {
        const taskMenus = await taskMenuService.list(req)
        success(res, 200, "Task Menu retrieved successfully", taskMenus)
    } catch (error) {
        next(error)
    }
}

exports.create = [
    createTaskMenuValidator,
    validate,
    async (req, res, next) => {
        try {
            const taskMenu = await taskMenuService.create(req)
            success(res, 200, "Task Menu created successfully", taskMenu)
        } catch (error) {
            next(error)
        }
    },
]

exports.update = [
    updateTaskMenuValidator,
    validate,
    async (req, res, next) => {
        try {
            const taskMenu = await taskMenuService.update(req)
            success(res, 200, "Task Menu updated successfully", taskMenu)
        } catch (error) {
            next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const taskMenu = await taskMenuService.delete(req)
        success(res, 200, "Task Menu deleted successfully", taskMenu)
    } catch (error) {
        next(error)
    }
}

exports.updateSequence = async (req, res, next) => {
    try {
        const taskMenu = await taskMenuService.updateSequence(req)
        success(res, 200, "Task Menu sequence updated successfully", taskMenu)
    } catch (error) {
        next(error)
    }
}
