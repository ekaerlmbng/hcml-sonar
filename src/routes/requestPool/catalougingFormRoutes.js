const express = require("express")
const router = express.Router()
const catalougingFormController = require("../../controllers/requestPool/catalougingFormController");
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.post("/:mcr_item_code", permissionMiddleware(['cat-form-update-item']), catalougingFormController.updateForm);
router.post("/duplicate/:type", permissionMiddleware(['cat-form-duplicate-view']), catalougingFormController.checkDuplicate);
router.get("/next-approval/:mcr_number", catalougingFormController.nextApproval);
router.post("/update-material-number/:mcr_item_code", permissionMiddleware(['cat-form-update-item']), catalougingFormController.updateMaterialNumber);
router.post("/update-status/:id", permissionMiddleware(['cat-form-update-item']), catalougingFormController.updateStatus);
router.get("/export-kpi-approval", catalougingFormController.exportKPIApproval);
router.get("/export-kpi-cataloguer", catalougingFormController.exportKPICataloguer);

module.exports = router
