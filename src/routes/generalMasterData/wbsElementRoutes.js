const express = require("express")
const router = express.Router()
const wbsElementController = require('../../controllers/generalMasterData/wbsElementController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware([ "workorder-header-view", "order-history-view"]), wbsElementController.list)
router.post("/", wbsElementController.createOrUpdate)

module.exports = router
