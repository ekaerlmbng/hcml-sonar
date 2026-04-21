const express = require("express")
const router = express.Router()
const itemNameMaterialTypeController = require("../../../controllers/dictionary/standardItemName/itemNameMaterialTypeController");

router.get("", itemNameMaterialTypeController.list);
router.post("", itemNameMaterialTypeController.create);
router.delete("/:id", itemNameMaterialTypeController.delete);

module.exports = router
