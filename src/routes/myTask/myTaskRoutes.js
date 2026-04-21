const express = require("express")
const myTaskController = require("../../controllers/myTask/myTaskController")
const router = express.Router()

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/", permissionMiddleware(["wo-task-view", "home-view"]), myTaskController.listMyTask)
router.get("/expediting", permissionMiddleware(["expediting-task-view", "home-view"]), myTaskController.listMyTaskExpediting)
router.get("/mcr", permissionMiddleware(["mcr-task-view", "home-view"]), myTaskController.listMyTaskMCR)

module.exports = router
