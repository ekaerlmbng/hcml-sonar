const express = require('express');
const router = express.Router();
const notificationController = require('../../controllers/dashboard/notificationController');

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get('/', permissionMiddleware(['my-notification-view']),  notificationController.get);
router.get('/read/:id', permissionMiddleware(['my-notification-read']),  notificationController.read);
router.get('/read-all', permissionMiddleware(['my-notification-read-all']),  notificationController.readAll);
router.get('/:id', notificationController.detail);

module.exports = router;