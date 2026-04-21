const express = require('express');
const router = express.Router();
const testController = require('../controllers/testController');

router.get('/', testController.index);
router.get('/workflow-config', testController.workflowConfig);
router.get('/insert-mail-cronjob', testController.insertMailCronjob);

module.exports = router;