const express = require("express")
const router = express.Router()
const priorityController = require('../../controllers/generalMasterData/priorityController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["priority-view"]), priorityController.list)
router.post("/", priorityController.createOrUpdate)

module.exports = router
