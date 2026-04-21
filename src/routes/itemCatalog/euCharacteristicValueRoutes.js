const express = require("express")
const router = express.Router()
const euCharacteristicValueController = require('../../controllers/itemCatalog/euCharacteristicValueController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", euCharacteristicValueController.list)
router.post("/export/char", euCharacteristicValueController.exportChar)

module.exports = router
