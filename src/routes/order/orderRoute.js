const express = require("express")
const router = express.Router()
const orderController = require("../../controllers/order/orderController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/tracking/:material_number/:order_number", orderController.tracking)
router.get("/next-approval/:order_code", orderController.nextApproval)
router.get("/summary-order", orderController.getSummaryOrder)
router.get("/open", permissionMiddleware(["inventory-marketplace-view"]), orderController.getOpenOrder)
router.get("/draft", permissionMiddleware(["draft-list-view"]), orderController.listOrder)
router.delete("/draft/:code", permissionMiddleware(["draft-list-delete"]), orderController.deleteOrderDraft)
router.get("/history", permissionMiddleware(["order-history-view", "workorder-header-view"]), orderController.listOrder)
router.get("/:code", permissionMiddleware(["workorder-header-view", "workorder-operation-view", "workorder-settlement-rule-view", "workorder-shipping-view", "workorder-component-view", "workorder-cargo-manifest-view"]), orderController.getOrder)
router.patch("/:code", permissionMiddleware(["workorder-create", "workorder-resend", "sap-sync-task-edit", "workorder-cargo-manifest-edit"]), orderController.updateOrder)
router.delete("/:code/component", permissionMiddleware(["workorder-component-edit"]), orderController.deleteOrderComponent)
router.post("/", orderController.createOrUpdateOrder)
router.post("/component", orderController.createOrUpdateComponent)
router.post("/operation", orderController.createOrUpdateOperation)
router.post("/settlement", orderController.createOrUpdateSettlement)

module.exports = router