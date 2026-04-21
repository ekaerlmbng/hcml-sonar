const express = require("express")
const router = express.Router()
const sapSyncParamMappingController = require("../../controllers/sap/sapSyncParamMappingController")
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/", sapSyncParamMappingController.listSapSyncParamMapping)
router.post("/", sapSyncParamMappingController.createSapSyncParamMapping)
router.get("/:code", sapSyncParamMappingController.getSapSyncParamMapping)
router.delete("/:code", sapSyncParamMappingController.deleteSapSyncParamMapping)
router.patch("/:code", sapSyncParamMappingController.updateSapSyncParamMapping)

module.exports = router
