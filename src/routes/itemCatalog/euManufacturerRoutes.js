const express = require("express")
const router = express.Router()
const euManufacturerController = require('../../controllers/itemCatalog/euManufacturerController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');
const euPlantController = require("../../controllers/itemCatalog/euPlantController");

router.get("/", permissionMiddleware(["manufacturer-view", "inventory-marketplace-view"]), euManufacturerController.list)
router.post("/", permissionMiddleware(["manufacturer-create-update"]), euManufacturerController.createOrUpdate)
router.post("/export/manufacturer", euManufacturerController.exportManufacturer)

module.exports = router
