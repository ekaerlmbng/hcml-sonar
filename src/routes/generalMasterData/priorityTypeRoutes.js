const express = require("express")
const router = express.Router()
const priorityTypeController = require('../../controllers/generalMasterData/priorityTypeController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["priority-type-view"]), priorityTypeController.list)
router.post("/", priorityTypeController.createOrUpdate)

module.exports = router
