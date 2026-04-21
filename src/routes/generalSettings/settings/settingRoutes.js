const express = require('express');
const router = express.Router();
const settingController = require('../../../controllers/generalSettings/settings/settingController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../../../middlewares/permissionMiddleware');

router.get('/kurs-usd', permissionMiddleware(['app-configuration-update']), settingController.getKurs);
router.get('/:code', permissionMiddleware(['app-configuration-view', 'my-profile-view', 'expediting-view', 'inventory-management-view', 'account-list-view']), settingController.get);
router.patch('/:code', permissionMiddleware(['app-configuration-update']), settingController.update);
router.post('/test-connection', permissionMiddleware(['app-configuration-test-connection']), settingController.testConnection);

module.exports = router;