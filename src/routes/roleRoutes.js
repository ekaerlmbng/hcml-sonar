const express = require("express")
const router = express.Router()
const roleController = require("../controllers/roleController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../middlewares/permissionMiddleware")

router.get("/", permissionMiddleware(["manage-role-view"]), roleController.getAllRole)
router.post("/", permissionMiddleware(["manage-role-create"]),roleController.createRole)
router.get("/:code", permissionMiddleware(["manage-role-view"]), roleController.getRole)
router.patch("/:code", permissionMiddleware(["manage-role-update"]), roleController.updateRole)
router.delete("/:code", permissionMiddleware(["manage-role-delete"]), roleController.deleteRole)
router.put("/:code", // permissionMiddleware(["roles-create"]), roleController.copyRole
)

module.exports = router
