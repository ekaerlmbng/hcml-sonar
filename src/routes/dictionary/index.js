const express = require("express")
const router = express.Router()

const standardItemNameRoutes = require("./standardItemName")
const characteristicRoutes = require("./characteristicRoutes")
const characteristicItemNameRoutes = require("./characteristicItemNameRoutes")
const abbreviationRoutes = require("./abbreviationRoutes")
const natoRoutes = require("./natoRoutes")
const smartcatAttachmentRoutes = require("./smartcatAttachmentRoutes")
router.use("/standard-item-name", standardItemNameRoutes)
router.use("/characteristics", characteristicRoutes)
router.use("/characteristic-item-name", characteristicItemNameRoutes)
router.use("/abbreviation", abbreviationRoutes)
router.use("/nato", natoRoutes)
router.use("/smartcat-attachments", smartcatAttachmentRoutes)

module.exports = router
