const express = require("express")
const router = express.Router()
const tableObjectController = require("../../../controllers/generalSettings/workflowApproval/tableObjectController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.get(
    "/",
    // permissionMiddleware(["general-settings-view"]),
    tableObjectController.list
)
router.post(
    "/",
    // permissionMiddleware(["general-settings-create"]),
    tableObjectController.create
)
router.put(
    "/:code",
    // permissionMiddleware(["general-settings-update"]),
    tableObjectController.update
)
router.delete(
    "/:code",
    // permissionMiddleware(["general-settings-delete"]),
    tableObjectController.delete
)

module.exports = router
