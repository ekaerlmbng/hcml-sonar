const express = require("express")
const router = express.Router()
const equipmentController = require('../../controllers/generalMasterData/equipmentController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["equipment-view", "workorder-header-edit"]), equipmentController.list)
router.post("/", equipmentController.createOrUpdate)

module.exports = router
