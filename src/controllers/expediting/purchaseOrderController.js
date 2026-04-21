const { success, fail } = require("../../utils/response")
const purchaseOrderService = require("../../services/expediting/purchaseOrderService")
const purchaseOrderItemService = require("../../services/expediting/purchaseOrderItemService")
const getPurchaseOrderFromCronService = require("../../services/sap/scripts/getPurchaseOrderCronService");

exports.view = async (req, res, next) => {
    try {
        const result = await purchaseOrderService.view(req)
        success(res, 200, "purchase orders retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.cron = async (req, res, next) => {
    try {
        const result = await getPurchaseOrderFromCronService.getPurchaseOrder(req)
        return true
    } catch (error) {
        return error
    }
}
