const express = require("express")
const router = express.Router()
const requestListController = require("../../controllers/requestPool/requestListController");
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get("", permissionMiddleware(['material-request-list-view']), requestListController.list);
router.get("/counting-status", requestListController.countingStatus);
router.get("/department-list",requestListController.getDepartement);
router.post("/export", permissionMiddleware(['material-request-list-view']), requestListController.exportExcel);
router.get("/:id", permissionMiddleware(['material-request-list-view']), requestListController.detail);

module.exports = router
