const express = require("express")
const router = express.Router()

const noteRoutes = require("./noteRoutes")
const advanceSearchMaterialRoutes = require("./advanceSearchMaterialRoutes")
router.use("/notes", noteRoutes)
router.use("/advance-search-material", advanceSearchMaterialRoutes)

module.exports = router
