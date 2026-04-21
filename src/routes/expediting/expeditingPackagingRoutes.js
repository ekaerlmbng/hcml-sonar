const express = require('express');
const router = express.Router();
const expeditingPackagingController = require('../../controllers/expediting/expeditingPackagingController')

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../middlewares/permissionMiddleware");

router.get('/', permissionMiddleware(["packaging-view", "expediting-view"]), expeditingPackagingController.list);
router.get('/:packaging_code', permissionMiddleware(["packaging-view", "expediting-view"]), expeditingPackagingController.detail);
router.post('/', permissionMiddleware(["packaging-create"]), expeditingPackagingController.create);
router.patch('/:packaging_code', permissionMiddleware(["packaging-edit"]), expeditingPackagingController.update);
router.delete('/:packaging_code', permissionMiddleware(["packaging-delete"]), expeditingPackagingController.delete);

module.exports = router;