const express = require("express")
const router = express.Router()
const functionalLocationController = require('../../controllers/generalMasterData/functionalLocationController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["functional-location-view", "workorder-header-edit"]), functionalLocationController.list)
router.post("/", functionalLocationController.createOrUpdate)

module.exports = router
