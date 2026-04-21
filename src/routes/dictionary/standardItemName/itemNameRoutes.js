const express = require("express")
const router = express.Router()
const itemNameController = require("../../../controllers/dictionary/standardItemName/itemNameController");
const permissionMiddleware = require("../../../middlewares/permissionMiddleware");

router.get("", permissionMiddleware(['item-name-view']), itemNameController.list);
router.get("/:id", permissionMiddleware(['item-name-view']), itemNameController.detail);
router.post("", permissionMiddleware(['item-name-create']), itemNameController.create);
router.patch("/:id", permissionMiddleware(['item-name-update']), itemNameController.update);
router.delete("/:id", permissionMiddleware(['item-name-delete']), itemNameController.delete);

module.exports = router
