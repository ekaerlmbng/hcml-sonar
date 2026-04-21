const express = require("express")
const router = express.Router()
const mailCronjobController = require("../controllers/mailCronjobController")

router.get("/send/:token", mailCronjobController.send)

module.exports = router