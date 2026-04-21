const express = require("express")
const router = express.Router()
const purchasingGroupController = require('../../controllers/generalMasterData/purchasingGroupController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", purchasingGroupController.list)
router.post("/", purchasingGroupController.createOrUpdate)

module.exports = router