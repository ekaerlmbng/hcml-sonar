const express = require("express")
const router = express.Router()
const itemNameImageController = require("../../../controllers/dictionary/standardItemName/itemNameImageController");
const permissionMiddleware = require("../../../middlewares/permissionMiddleware");

router.get("", itemNameImageController.list);
// router.get("/:id", itemNameImageController.preview);
router.post("", permissionMiddleware(["rel-item-name-image-create"]), itemNameImageController.create);
router.delete("/:id", permissionMiddleware(["rel-item-name-image-delete"]), itemNameImageController.delete);

module.exports = router
