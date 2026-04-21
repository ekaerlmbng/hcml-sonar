const express = require("express")
const router = express.Router()
const draftListController = require("../../controllers/requestPool/draftListController");
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get("", permissionMiddleware(['draft-list-mcr-view']), draftListController.listDraft);
router.post("", permissionMiddleware(['draft-list-mcr-add-or-edit']), draftListController.create);
router.get("/:id", permissionMiddleware(['draft-list-mcr-view']), draftListController.detail);
router.patch("/:id", permissionMiddleware(['draft-list-mcr-add-or-edit']), draftListController.update);
router.delete("/:id", permissionMiddleware(['draft-list-delete']), draftListController.delete);
router.get("/send/:id", permissionMiddleware(['user-form-send']), draftListController.send);

module.exports = router
