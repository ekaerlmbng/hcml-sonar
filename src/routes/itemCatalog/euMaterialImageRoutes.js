const express = require("express")
const router = express.Router()
const euMaterialController = require("../../controllers/itemCatalog/euMaterialImageController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.post("/:material_number", permissionMiddleware(["inventory-management-update"]), euMaterialController.multipleImages)
router.delete("/:id", permissionMiddleware(["inventory-management-update"]), euMaterialController.delete)

module.exports = router
