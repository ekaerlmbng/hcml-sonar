const express = require("express")
const router = express.Router()
const itemNameMaterialGroupController = require("../../../controllers/dictionary/standardItemName/itemNameMaterialGroupController");

router.get("", itemNameMaterialGroupController.list);
router.post("", itemNameMaterialGroupController.create);
router.delete("/:id", itemNameMaterialGroupController.delete);

module.exports = router
