const express = require("express")
const router = express.Router()
const costCenterController = require('../../controllers/generalMasterData/costCenterController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["cost-center-view", "workorder-header-view", "order-history-view"]), costCenterController.list)
router.post("/", costCenterController.createOrUpdate)

module.exports = router
