const express = require("express")
const router = express.Router()
const recipientController = require('../../controllers/generalMasterData/recipientController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", recipientController.list)
router.post("/", recipientController.createOrUpdate)

module.exports = router
