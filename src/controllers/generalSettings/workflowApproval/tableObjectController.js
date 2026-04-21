const { success, fail } = require("../../../utils/response")
const tableObjectService = require("../../../services/generalSettings/workflowApproval/tableObjectService")
const validate = require("../../../middlewares/validationMiddleware")
const {
    createTableObjectValidator,
    updateTableObjectValidator,
} = require("../../../validators/tableObjectValidator")

exports.list = async (req, res, next) => {
    try {
        const tasks = await tableObjectService.list(req)
        success(res, 200, "table object retrieved successfully", tasks)
    } catch (error) {
        next(error)
    }
}

exports.create = [
    createTableObjectValidator,
    validate,
    async (req, res, next) => {
        try {
            const tableObject = await tableObjectService.create(req)
            success(res, 200, "Table Object created successfully", tableObject)
        } catch (error) {
            next(error)
        }
    },
]

exports.update = [
    updateTableObjectValidator,
    validate,
    async (req, res, next) => {
        try {
            const tableObject = await tableObjectService.update(req)
            if (!tableObject) {
                return fail(res, 404, "Table Object Not Found")
            }
            success(res, 200, "Table Object updated successfully", tableObject)
        } catch (error) {
            next(error)
        }
    },
]

exports.delete = async (req, res, next) => {
    try {
        const tableObject = await tableObjectService.delete(req)
        if (!tableObject) {
            return fail(res, 404, "Table Object Not Found")
        }
        success(res, 200, "Table Object deleted successfully", tableObject)
    } catch (error) {
        next(error)
    }
}
