const express = require("express")
const router = express.Router()
const taskController = require("../../../controllers/generalSettings/workflowApproval/taskController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.get("/", permissionMiddleware(["task-view"]), taskController.list)
router.post( "/", permissionMiddleware(["task-create"]), taskController.create )
router.put( "/:code", permissionMiddleware(["task-update"]), taskController.update )
router.delete( "/:code", permissionMiddleware(["task-delete"]), taskController.delete )

module.exports = router
