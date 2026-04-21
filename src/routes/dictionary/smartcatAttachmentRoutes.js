const express = require("express");
const router = express.Router();
const controller = require("../../controllers/dictionary/smartcatAttachmentController");
const upload = require("../../middlewares/uploadMiddleware");
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

// LIST & SEARCH
router.get("", permissionMiddleware(["smartcat-attachment-view"]), controller.list);

// FOLDER
router.post("/folders", permissionMiddleware(["smartcat-attachment-create"]), controller.createFolder);
router.patch("/folders/:id", permissionMiddleware(["smartcat-attachment-rename"]), controller.renameFolder);
router.patch("/folders/:id/move", permissionMiddleware(["smartcat-attachment-move"]), controller.moveFolder);
router.delete("/folders/:id", permissionMiddleware(["smartcat-attachment-delete"]), controller.deleteFolder);

// FILE
router.post("/files", permissionMiddleware(["smartcat-attachment-create"]), upload.array("files", 10), controller.uploadFile);
router.patch("/files/:id", permissionMiddleware(["smartcat-attachment-rename"]), controller.renameFile);
router.patch("/files/:id/move", permissionMiddleware(["smartcat-attachment-move"]), controller.moveFile);
router.delete("/files/:id", permissionMiddleware(["smartcat-attachment-delete"]), controller.deleteFile);
router.get("/files/:id", permissionMiddleware(["smartcat-attachment-view"]), controller.previewFile);

module.exports = router;
