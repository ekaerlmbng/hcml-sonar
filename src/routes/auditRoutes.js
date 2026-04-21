const express = require("express")
const router = express.Router()
const auditController = require("../controllers/auditController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../middlewares/permissionMiddleware")

router.get("/", permissionMiddleware(["model-log-view"]), auditController.view)
router.get("/export", permissionMiddleware(["model-log-export"]), auditController.export)

module.exports = router
