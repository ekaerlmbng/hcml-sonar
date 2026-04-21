const express = require("express")
const router = express.Router()
const mainWorkCenterController = require('../../controllers/generalMasterData/mainWorkCenterController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["work-center-view", "workorder-header-edit"]), mainWorkCenterController.list)
router.post("/", mainWorkCenterController.createOrUpdate)

module.exports = router
