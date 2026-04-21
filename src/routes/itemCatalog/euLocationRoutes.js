const express = require("express")
const router = express.Router()
const euLocationController = require('../../controllers/itemCatalog/euLocationController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", euLocationController.list)
router.post("/", euLocationController.createOrUpdate)
router.post("/export/location", euLocationController.exportLocation)

module.exports = router
