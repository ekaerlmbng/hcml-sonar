const express = require("express")
const router = express.Router()
const characteristicController = require("../../controllers/dictionary/characteristicController");
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get("", permissionMiddleware(["characteristic-view"]), characteristicController.list);
router.get("/:id", permissionMiddleware(["characteristic-view"]), characteristicController.detail);
router.post("", permissionMiddleware(["characteristic-create"]), characteristicController.create);
router.patch("/:id", permissionMiddleware(["characteristic-update"]), characteristicController.update);
router.delete("/:id", permissionMiddleware(["characteristic-delete"]), characteristicController.delete);

module.exports = router
