const express = require("express")
const router = express.Router()
const plantLocationController = require('../../controllers/generalMasterData/plantLocationController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["plant-location-view", "inventory-marketplace-view", "workorder-header-view", "order-history-view"]), plantLocationController.list)
router.post("/", plantLocationController.createOrUpdate)
router.put("/:plant_location", plantLocationController.updateUnloadingPoint)

module.exports = router
