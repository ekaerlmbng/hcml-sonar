const express = require("express")
const router = express.Router()
const activityLogController = require("../controllers/activityLogController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../middlewares/permissionMiddleware")

router.get( "/", permissionMiddleware(["activity-log-view"]), activityLogController.view )
router.get( "/export", permissionMiddleware(["activity-log-export"]), activityLogController.export )

module.exports = router
