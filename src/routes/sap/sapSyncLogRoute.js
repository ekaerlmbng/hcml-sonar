const express = require("express")
const router = express.Router()
const sapSyncLogController = require("../../controllers/sap/sapSyncLogController")
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/", sapSyncLogController.list)
router.get("/:id", sapSyncLogController.listBySapSyncTask)

module.exports = router
