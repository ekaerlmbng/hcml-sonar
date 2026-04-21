const express = require("express")
const router = express.Router()
const orderTypeController = require('../../controllers/generalMasterData/orderTypeController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["order-type-view", "workorder-header-edit"]), orderTypeController.list)
router.post("/", orderTypeController.createOrUpdate)

module.exports = router
