const express = require("express");
const router = express.Router();

const natoController = require("../../controllers/dictionary/natoController");

router.get("", natoController.list);
router.get("/:id", natoController.detail);
router.post("", natoController.create);
router.patch("/:id", natoController.update);
router.delete("/:id", natoController.delete);

module.exports = router;
