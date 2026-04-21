const express = require("express")
const router = express.Router()
const mrpTypeController = require('../../controllers/generalMasterData/mrpTypeController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["inventory-marketplace-view", "workorder-header-view", "order-history-view"]), mrpTypeController.list)
router.post("/", mrpTypeController.createOrUpdate)

module.exports = router
