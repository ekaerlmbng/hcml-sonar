const express = require("express")
const router = express.Router()
const euColloquialController = require('../../controllers/itemCatalog/euColloquialController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["colloquial-view"]), euColloquialController.list)
router.post("/", permissionMiddleware(["colloquial-create-update"]), euColloquialController.createOrUpdate)

module.exports = router
