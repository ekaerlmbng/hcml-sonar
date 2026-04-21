const express = require("express")
const router = express.Router()
const glAccountController = require('../../controllers/generalMasterData/glAccountController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["workorder-header-view","order-history-view"]), glAccountController.list)
router.post("/", glAccountController.createOrUpdate)

module.exports = router
