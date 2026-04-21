const express = require("express")
const router = express.Router()
const userFormController = require("../../controllers/requestPool/userFormController");
const multer = require("multer");
const permissionMiddleware = require("../../middlewares/permissionMiddleware");
const upload = multer({ storage: multer.memoryStorage() });

router.post("", permissionMiddleware(['user-form-create-new-item']), userFormController.create);
router.patch("/:id", permissionMiddleware(['user-form-update-item']), userFormController.update);
router.get("/:id", permissionMiddleware(['user-form-basic-data-view', 'cat-form-basic-data-view']), userFormController.detail);
router.delete("/:id", permissionMiddleware(['user-form-delete-item']), userFormController.delete);
router.post("/:id", permissionMiddleware(['user-form-import']), upload.single("file"),userFormController.importExcel);
router.post("/notes/:id", permissionMiddleware(['user-form-notes-update', 'cat-form-notes-update']), userFormController.updateNotes);

// router.post("/", requestListController.export);

module.exports = router
