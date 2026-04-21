const express = require("express")
const router = express.Router()
const notificationTemplateController = require("../../../controllers/generalSettings/workflowApproval/notificationTemplateController")
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.post( "/create", permissionMiddleware(["notification-templates-create"]), notificationTemplateController.createNotificationTemplate )
router.get( "/list", permissionMiddleware(["notification-templates-view"]), notificationTemplateController.listNotificationTemplate )
router.get( "/:code", permissionMiddleware(["notification-templates-view"]), notificationTemplateController.getNotificationTemplate )
router.patch( "/:code", permissionMiddleware(["notification-templates-update"]), notificationTemplateController.updateNotificationTemplate )
router.delete( "/:code", permissionMiddleware(["notification-templates-delete"]), notificationTemplateController.deleteNotificationTemplate )

module.exports = router
