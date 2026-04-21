const express = require('express');
const router = express.Router();
const transactionLogController = require('../controllers/transactionLogController');

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require('../middlewares/permissionMiddleware');

router.get('/', permissionMiddleware(['transaction-log-view']), transactionLogController.view);
router.get('/export', permissionMiddleware(['transaction-log-export']), transactionLogController.export);
router.post('/', transactionLogController.create);
router.get('/wo-tracking', transactionLogController.woTracking);
router.get('/mcr-tracking', transactionLogController.mcrTracking);

module.exports = router;