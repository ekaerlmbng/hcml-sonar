const express = require("express")
const router = express.Router()
const userController = require("../controllers/userController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../middlewares/permissionMiddleware")

router.get( "/user-pmd", userController.listUserPMD)
router.get( "/get-users-other-db", userController.getOtherDB )
router.get( "/", permissionMiddleware(["account-list-view", "home-view", "expediting-view", "workorder-header-view", "order-history-view", "history-list-expediting-view", "departement-view", "purchasing-group-view", "model-log-view"]), userController.getAllUsers )
router.post( "/", permissionMiddleware(["account-list-create"]), userController.createUser )
router.patch( "/:code/status", permissionMiddleware(["account-list-update"]), userController.changeStatusUser )
router.get( "/list-role-permission/:user_code", userController.getRolePermission )
router.get( "/:code", permissionMiddleware(["account-list-view", "my-profile-view"]), userController.getUserByCode )
router.patch( "/:code", permissionMiddleware(["account-list-update", "my-profile-view"]), userController.updateUser )

module.exports = router
