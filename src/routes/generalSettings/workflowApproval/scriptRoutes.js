const express = require("express")
const router = express.Router()
const scriptController = require("../../../controllers/generalSettings/workflowApproval/scriptController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.get( "/list", permissionMiddleware(["script-view"]), scriptController.getAllScriptPagination )
router.post( "/create", permissionMiddleware(["script-create"]), scriptController.createScript )
router.get( "/:code", permissionMiddleware(["script-view"]), scriptController.getScript )
router.patch( "/:code", permissionMiddleware(["script-update"]), scriptController.updateScript )
router.delete( "/:code", permissionMiddleware(["script-delete"]), scriptController.deleteScript )

module.exports = router
