const express = require("express")
const router = express.Router()
const euMaterialController = require("../../controllers/itemCatalog/euMaterialController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/soh-safety-stock", euMaterialController.getSohSafetyStock)
router.get("/e-commerce", permissionMiddleware(["inventory-management-view", "inventory-marketplace-view", "workorder-header-view", "order-history-view"]), euMaterialController.listECommerce)
router.get("/e-commerce/:material_number", permissionMiddleware(["inventory-management-view", "inventory-marketplace-view", "workorder-header-view", "cat-form-basic-data-view"]), euMaterialController.getECommerce)
router.post("/import", permissionMiddleware(["inventory-management-import"]), euMaterialController.import)
router.get("/export/update-stock", euMaterialController.exportUpdateStock)
router.get("/export/material-movement", euMaterialController.exportMaterialMovement)
router.post("/export/material", euMaterialController.exportMaterial)
router.patch("/:material_number", permissionMiddleware(["inventory-management-update"]), euMaterialController.update)
router.post("/", euMaterialController.createOrUpdate)
router.delete("/:material_number", permissionMiddleware(["inventory-management-delete-material-excel"]), euMaterialController.delete)

module.exports = router
