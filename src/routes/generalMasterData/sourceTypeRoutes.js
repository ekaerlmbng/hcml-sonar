const express = require("express")
const router = express.Router()
const sourceTypeController = require('../../controllers/generalMasterData/sourceTypeController')

router.get("/", sourceTypeController.list)

module.exports = router
