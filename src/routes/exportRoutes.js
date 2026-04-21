const express = require("express")
const router = express.Router()
const exportController = require('../controllers/exportController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../middlewares/permissionMiddleware');

router.get("/master-data", exportController.exportMasterData)

module.exports = router