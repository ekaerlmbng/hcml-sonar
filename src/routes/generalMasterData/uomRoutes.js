const express = require("express")
const router = express.Router()
const uomController = require('../../controllers/generalMasterData/uomController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["unit-of-measure-view"]), uomController.list)
router.post("/", uomController.createOrUpdate)

module.exports = router
