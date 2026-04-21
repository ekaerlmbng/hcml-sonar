const express = require("express")
const router = express.Router()
const companyController = require('../../controllers/generalMasterData/companyController')
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get("", permissionMiddleware(['company-view']), companyController.list)
router.get("/:id", permissionMiddleware(['company-view']), companyController.detail)
router.post("", permissionMiddleware(['company-create']), companyController.create)
router.patch("/:id", permissionMiddleware(['company-update']), companyController.update)
router.delete("/:id", permissionMiddleware(['company-delete']), companyController.delete)

module.exports = router
