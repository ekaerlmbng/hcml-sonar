const express = require('express');
const subMenuController = require("../../../controllers/generalSettings/manageMenu/subMenuController");
const router = express.Router();

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../../middlewares/permissionMiddleware');

router.get('/', subMenuController.get);
router.get('/:code/update-status', permissionMiddleware(['sub-menu-update-status']), subMenuController.updateStatus);

module.exports = router;