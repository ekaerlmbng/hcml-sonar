const express = require("express")
const router = express.Router()
const advanceSearchMaterialController = require("../../controllers/navbar/advanceSearchMaterialController");

router.post("", advanceSearchMaterialController.list);
router.get("/:id", advanceSearchMaterialController.detail);

module.exports = router
