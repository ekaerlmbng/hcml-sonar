const express = require("express")
const menuController = require("../../../controllers/generalSettings/manageMenu/menuController")
const router = express.Router()

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.get("/", menuController.get)
router.get("/:code/update-status", permissionMiddleware(["menu-update-status"]), menuController.updateStatus)

module.exports = router
