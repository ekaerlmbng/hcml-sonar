const express = require("express");
const router = express.Router()
const imageController = require("../controllers/imageController")

router.post("/", imageController.getFileWebhook)

module.exports = router
