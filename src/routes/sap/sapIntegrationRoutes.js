const express = require("express")
const router = express.Router()
const sapIntegrationController = require("../../controllers/sap/sapIntegrationController")
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/execute/:sap_sync/:key?", sapIntegrationController.execute)

module.exports = router
