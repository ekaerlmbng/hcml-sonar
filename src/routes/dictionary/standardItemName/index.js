const express = require("express")
const router = express.Router()

const itemNameRoutes = require("./itemNameRoutes")
const itemNameColloquialRoutes = require("./itemNameColloquialRoutes")
const itemNameMaterialTypeRoutes = require("./itemNameMaterialTypeRoutes")
const itemNameMaterialGroupRoutes = require("./itemNameMaterialGroupRoutes")
const itemNameImageRoutes = require("./itemNameImageRoutes")

router.use("/item-names", itemNameRoutes)
router.use("/item-name-colloquials", itemNameColloquialRoutes)
router.use("/item-name-material-types", itemNameMaterialTypeRoutes)
router.use("/item-name-material-groups", itemNameMaterialGroupRoutes)
router.use("/item-name-images", itemNameImageRoutes)

module.exports = router
