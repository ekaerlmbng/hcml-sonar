const express = require("express")
const router = express.Router()
const manufacturController = require('../../controllers/generalMasterData/manufacturController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", manufacturController.list)
router.post("/", manufacturController.createOrUpdate)

module.exports = router
