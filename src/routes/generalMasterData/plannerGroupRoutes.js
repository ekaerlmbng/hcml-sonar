const express = require("express")
const router = express.Router()
const plannerGroupController = require('../../controllers/generalMasterData/plannerGroupController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../middlewares/permissionMiddleware');

router.get("/", permissionMiddleware(["planner-group-view", "workorder-header-edit"]), plannerGroupController.list)
router.post("/", plannerGroupController.createOrUpdate)

module.exports = router
