const express = require("express");
const router = express.Router();
const characteristicItemNameController = require("../../controllers/dictionary/characteristicItemNameController");
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get("", permissionMiddleware(["characteristic-item-name-view"]), characteristicItemNameController.list);
router.post("", permissionMiddleware(["characteristic-item-name-create"]), characteristicItemNameController.create);
router.post("/values", permissionMiddleware(["characteristic-item-name-value-create"]), characteristicItemNameController.createValue);
router.patch("", permissionMiddleware(["characteristic-item-name-update"]), characteristicItemNameController.update);
router.get("/values", permissionMiddleware(["characteristic-item-name-value-view"]), characteristicItemNameController.listValues);
router.get("/:id", permissionMiddleware(["characteristic-item-name-view"]), characteristicItemNameController.detail);
router.delete("/:id", permissionMiddleware(["characteristic-item-name-delete"]), characteristicItemNameController.delete);
router.get("/values/:id", permissionMiddleware(["characteristic-item-name-value-view"]), characteristicItemNameController.detailValue);
router.patch("/values", permissionMiddleware(["characteristic-item-name-value-update"]), characteristicItemNameController.updateValue);
router.delete("/values/:id", permissionMiddleware(["characteristic-item-name-value-delete"]), characteristicItemNameController.deleteValue);

module.exports = router;
