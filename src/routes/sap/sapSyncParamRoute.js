const express = require("express")
const router = express.Router()
const sapSyncParamController = require("../../controllers/sap/sapSyncParamController")
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/", sapSyncParamController.listSapSyncParam)
router.post("/", sapSyncParamController.createSapSyncParam)
router.get("/:sap_sync", sapSyncParamController.getSapSyncParam)
router.delete("/:sap_sync_param", sapSyncParamController.deleteSapSyncParam)
router.patch("/:sap_sync_param", sapSyncParamController.updateSapSyncParam)

module.exports = router
