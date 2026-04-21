const express = require("express")
const router = express.Router()

const draftListRoutes = require("./draftListRoutes")
const requestListRoutes = require("./requestListRoutes")
const userFormRoutes = require("./userFormRoutes")
const catalougingFormRoutes = require("./catalougingFormRoutes")
router.use("/draft-list", draftListRoutes)
router.use("/request-list", requestListRoutes)
router.use("/user-form", userFormRoutes)
router.use("/catalouging-form", catalougingFormRoutes)

module.exports = router
