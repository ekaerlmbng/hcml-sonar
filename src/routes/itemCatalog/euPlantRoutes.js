const express = require("express")
const router = express.Router()
const euPlantController = require('../../controllers/itemCatalog/euPlantController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", euPlantController.list)
router.post("/", euPlantController.createOrUpdate)
router.post("/export/plant", euPlantController.exportPlant)

module.exports = router
