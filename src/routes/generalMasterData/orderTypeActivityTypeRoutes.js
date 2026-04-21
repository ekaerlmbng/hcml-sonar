const express = require("express")
const router = express.Router()
const orderTypeActivityTypeController = require('../../controllers/generalMasterData/orderTypeActivityTypeController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["order-type-actifity-type-view", "workorder-header-edit"]), orderTypeActivityTypeController.list)
router.post("/", orderTypeActivityTypeController.createOrUpdate)

module.exports = router
