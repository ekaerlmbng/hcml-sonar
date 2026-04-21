const validate = require("../../middlewares/validationMiddleware")
const purchaseOrderItemScheduleService = require("../../services/order/purchaseOrderItemScheduleService")
const {
    createPurchaseOrderItemScheduleValidator,
} = require("../../validators/purchaseOrderItemScheduleValidator")
const { success, fail } = require("../../utils/response")


exports.list = async (req, res, next) => {
    try {
        const result = await purchaseOrderItemScheduleService.list(req)
        success(res, 200, "purchase order item schedule retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdate = [
    createPurchaseOrderItemScheduleValidator,
    validate,
    async (req, res, next) => {
        try {
            const purchaseOrderItemSchedule = await purchaseOrderItemScheduleService.createOrUpdate(req)
            success(
                res,
                200,
                "craete or update purchase order item schedule successfully",
                purchaseOrderItemSchedule
            )
        } catch (error) {
            next(error)
        }
    },
]