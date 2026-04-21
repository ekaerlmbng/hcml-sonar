const express = require("express")
const router = express.Router()
const sapSyncTaskController = require("../../controllers/sap/sapSyncTaskController")

const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/", permissionMiddleware(["sap-sync-task-view"]), sapSyncTaskController.list)
router.post("/", sapSyncTaskController.create)
router.post("/synchron/:sap_sync/:key?", permissionMiddleware(["master-data-sync-syncronize"]), sapSyncTaskController.synchron)
router.post("/resynchron/:sap_sync_task_id?", permissionMiddleware(["sap-sync-task-syncron"]), sapSyncTaskController.resynchron)

module.exports = router
