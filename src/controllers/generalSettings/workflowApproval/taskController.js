const { success, fail } = require("../../../utils/response")
const taskService = require("../../../services/generalSettings/workflowApproval/taskService")
const validate = require("../../../middlewares/validationMiddleware")
const {
    createTaskValidator,
    updateTaskValidator,
} = require("../../../validators/taskValidator")

exports.list = async (req, res, next) => {
    try {
        const tasks = await taskService.list(req)
        success(res, 200, "Task retrieved successfully", tasks)
    } catch (error) {
        next(error)
    }
}

exports.create = [
    createTaskValidator,
    validate,
    async (req, res, next) => {
        try {
            const task = await taskService.create(req)
            success(res, 200, "Task created successfully", task)
        } catch (error) {
            next(error)
        }
    },
]

exports.update = [
    updateTaskValidator,
    validate,
    async (req, res, next) => {
        try {
            const task = await taskService.update(req)
            success(res, 200, "Task updated successfully", task)
        } catch (error) {
            next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const task = await taskService.delete(req)
        if (!task) {
            return fail(res, 404, "Task Not Found")
        }
        success(res, 200, "Task deleted successfully", task)
    } catch (error) {
        next(error)
    }
}
