const express = require("express")
const router = express.Router()
const departementController = require('../../controllers/generalMasterData/departementController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", departementController.list)
router.post("/", departementController.createOrUpdate)

module.exports = router