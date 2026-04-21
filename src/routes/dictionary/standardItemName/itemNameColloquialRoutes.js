const express = require("express")
const router = express.Router()
const itemNameColloquialController = require("../../../controllers/dictionary/standardItemName/itemNameColloquialController");
const permissionMiddleware = require("../../../middlewares/permissionMiddleware");

router.get("", itemNameColloquialController.list);
router.post("", permissionMiddleware(["rel-colloquial-create"]), itemNameColloquialController.create);
router.delete("/:id", permissionMiddleware(["rel-colloquial-delete"]), itemNameColloquialController.delete);

module.exports = router
