const express = require("express")
const router = express.Router()
const noteController = require("../../controllers/navbar/noteController");

router.get("", noteController.list);
router.get("/:id", noteController.detail);
router.post("", noteController.create);
router.patch("/:id", noteController.update);
router.delete("/:id", noteController.delete);

module.exports = router
