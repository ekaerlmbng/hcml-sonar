const express = require("express")
const router = express.Router()
const materialTypeController = require('../../controllers/generalMasterData/materialTypeController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["material-type-view"]), materialTypeController.list)
router.post("/", materialTypeController.createOrUpdate)

module.exports = router
