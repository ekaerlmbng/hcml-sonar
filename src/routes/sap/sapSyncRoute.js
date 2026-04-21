const express = require("express")
const router = express.Router()
const sapSyncController = require("../../controllers/sap/sapSyncController")
const sapSyncParamController = require("../../controllers/sap/sapSyncParamController")
const sapSyncParamMappingController = require("../../controllers/sap/sapSyncParamMappingController")
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/", permissionMiddleware(["master-data-sync-view", "sap-configuration-view"]), sapSyncController.listSapSync)
router.post("/", permissionMiddleware(["sap-configuration-create"]), sapSyncController.createSapSync)
router.get("/:sap_sync", sapSyncController.getSapSync)
router.delete("/:sap_sync", permissionMiddleware(["sap-configuration-delete"]), sapSyncController.deleteSapSync)
router.patch("/:sap_sync", permissionMiddleware(["sap-configuration-update"]), sapSyncController.updateSapSync)

// param
router.get("/:sap_sync/params", permissionMiddleware(["sap-configuration-param-view"]), sapSyncParamController.listSapSyncParam)
router.post("/:sap_sync/params", permissionMiddleware(["sap-configuration-param-create"]), sapSyncParamController.createSapSyncParam)
router.get( "/:sap_sync/params/:sap_sync_param", sapSyncParamController.getSapSyncParam )
router.delete( "/:sap_sync/params/:sap_sync_param", permissionMiddleware(["sap-configuration-param-delete"]), sapSyncParamController.deleteSapSyncParam )
router.patch( "/:sap_sync/params/:sap_sync_param", permissionMiddleware(["sap-configuration-param-update"]), sapSyncParamController.updateSapSyncParam )

// mapping
router.get( "/:sap_sync/params/:sap_sync_param/mappings", permissionMiddleware(["sap-configuration-param-view"]), sapSyncParamMappingController.listSapSyncParamMapping )
router.post( "/:sap_sync/params/:sap_sync_param/mappings", permissionMiddleware(["sap-configuration-param-mapping-create"]), sapSyncParamMappingController.createSapSyncParamMapping )
router.get( "/:sap_sync/params/:sap_sync_param/mappings/:id", sapSyncParamMappingController.getSapSyncParamMapping )
router.delete( "/:sap_sync/params/:sap_sync_param/mappings/:id", permissionMiddleware(["sap-configuration-param-mapping-delete"]), sapSyncParamMappingController.deleteSapSyncParamMapping )
router.patch( "/:sap_sync/params/:sap_sync_param/mappings/:id", permissionMiddleware(["sap-configuration-param-mapping-update"]), sapSyncParamMappingController.updateSapSyncParamMapping )

module.exports = router
