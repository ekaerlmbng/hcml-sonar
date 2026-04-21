const express = require("express")
const router = express.Router()
const euValuationController = require('../../controllers/itemCatalog/euValuationController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", euValuationController.list)
router.post("/export/valuation", euValuationController.exportValuation)

module.exports = router
