const express = require("express")
const router = express.Router()
const orderController = require("../controllers/order/orderController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../middlewares/permissionMiddleware")

router.get("/show-items", permissionMiddleware(["inventory-marketplace-view"]), orderController.showComponent)
router.post("/add-items", permissionMiddleware(["workorder-component-edit"]), orderController.addComponent)
router.patch("/update-items/:id", permissionMiddleware(["workorder-component-edit"]), orderController.updateComponent)
router.delete("/delete-items/:id", permissionMiddleware(["workorder-component-edit"]), orderController.deleteComponent)

module.exports = router
