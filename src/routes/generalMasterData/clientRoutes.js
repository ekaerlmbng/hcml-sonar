const express = require("express")
const router = express.Router()
const clientController = require('../../controllers/generalMasterData/clientController')
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get("", permissionMiddleware(['client-view']), clientController.list)
router.post("", permissionMiddleware(['client-create']), clientController.create)
router.patch("/:id", permissionMiddleware(['client-update']), clientController.update)
router.delete("/:id", permissionMiddleware(['client-delete']), clientController.delete)

module.exports = router
