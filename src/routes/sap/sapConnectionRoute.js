const express = require("express")
const router = express.Router()
const sapConnectionController = require("../../controllers/sap/sapConnectionController")
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/", permissionMiddleware(["sap-connection-view"]), sapConnectionController.listSapConnection)
router.post("/", permissionMiddleware(["sap-connection-create"]), sapConnectionController.createSapConnection)
router.delete("/:code", permissionMiddleware(["sap-connection-delete"]), sapConnectionController.deleteSapConnection)
router.patch("/:code", permissionMiddleware(["sap-connection-update"]), sapConnectionController.updateSapConnection)
router.patch( "/:code/default", permissionMiddleware(["sap-connection-default"]), sapConnectionController.updateDefaultSapConnection )
router.get("/test-connection", sapConnectionController.testConnection)
router.get("/default", sapConnectionController.getSapConnection)

module.exports = router
