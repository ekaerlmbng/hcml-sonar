const express = require("express")
const router = express.Router()
const mailTemplateController = require("../../../controllers/generalSettings/workflowApproval/mailTemplateController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.get( "/list", permissionMiddleware(["mail-templates-view"]), mailTemplateController.getAllMailTemplatePagination )
router.post( "/create", permissionMiddleware(["mail-templates-create"]), mailTemplateController.createMailTemplate )
router.get( "/:code", permissionMiddleware(["mail-templates-view"]), mailTemplateController.getMailTemplate )
router.patch( "/:code", permissionMiddleware(["mail-templates-update"]), mailTemplateController.updateMailTemplate )
router.delete( "/:code", permissionMiddleware(["mail-templates-delete"]), mailTemplateController.deleteMailTemplate )

module.exports = router
