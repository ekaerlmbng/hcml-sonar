const express = require("express")
const router = express.Router()
const taskMenuController = require("../../../controllers/generalSettings/workflowApproval/taskMenuController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.get(
    "/",
    permissionMiddleware(["task-menus-view"]),
    taskMenuController.list
)
router.post(
    "/",
    permissionMiddleware(["task-menus-create"]),
    taskMenuController.create
)
router.put(
    "/:id",
    permissionMiddleware(["task-menus-update"]),
    taskMenuController.update
)
router.delete(
    "/:id",
    permissionMiddleware(["task-menus-delete"]),
    taskMenuController.delete
)
router.patch(
    "/:id",
    permissionMiddleware(["task-menus-update"]),
    taskMenuController.updateSequence
)

module.exports = router
