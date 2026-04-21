const express = require("express")
const router = express.Router()
const profitCenterController = require('../../controllers/generalMasterData/profitCenterController')

router.get("/", profitCenterController.list)

module.exports = router
