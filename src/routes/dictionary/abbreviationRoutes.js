const express = require("express")
const router = express.Router()
const abbreviationController = require("../../controllers/dictionary/abbreviationController");

router.get("", abbreviationController.list);
router.get("/:id", abbreviationController.detail);
router.post("", abbreviationController.create);
router.patch("/:id", abbreviationController.update);
router.delete("/:id", abbreviationController.delete);

module.exports = router
