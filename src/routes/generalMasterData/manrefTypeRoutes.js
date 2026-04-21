const express = require("express")
const router = express.Router()
const manrefTypeController = require('../../controllers/generalMasterData/manrefTypeController')

router.get("/", manrefTypeController.list)

module.exports = router
