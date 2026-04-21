const express = require("express")
const router = express.Router()
const activityTypeController = require('../../controllers/generalMasterData/activityTypeController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["activity-type-view"]), activityTypeController.list)
router.post("/", activityTypeController.createOrUpdate)

module.exports = router
