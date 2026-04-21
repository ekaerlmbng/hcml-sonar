const express = require('express');
const router = express.Router();
const expeditingController = require('../../controllers/expediting/expeditingController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get('/tracking/:material_number/:po_number', expeditingController.tracking);
router.get('/next-approval/:expediting_number', expeditingController.nextApproval);
router.get('/processing-warehouse', expeditingController.getProcessingWarehouse);
router.get('/summary', expeditingController.getSummary);
router.get('/get-po-expediting/:vendor_number', permissionMiddleware(['expediting-view']), expeditingController.getPOExpediting);
router.patch('/:expediting_number', permissionMiddleware(['expediting-edit']), expeditingController.update);
router.get('/:expediting_number', permissionMiddleware(['expediting-view']), expeditingController.detail);
router.get('/', permissionMiddleware(['draft-list-expediting-view', 'history-list-expediting-view']), expeditingController.list);
router.post('/', permissionMiddleware(['expediting-create']), expeditingController.create);
router.delete('/:expediting_number', permissionMiddleware(['draft-list-expediting-delete']), expeditingController.delete);

module.exports = router;