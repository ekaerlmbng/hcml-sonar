const express = require("express")
const router = express.Router()
const materialGroupController = require('../../controllers/generalMasterData/materialGroupController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["material-group-view", "inventory-marketplace-view", "inventory-management-view"]), materialGroupController.list)
router.post("/", materialGroupController.createOrUpdate)

module.exports = router
