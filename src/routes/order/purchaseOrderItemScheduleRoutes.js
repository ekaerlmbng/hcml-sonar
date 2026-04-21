const express = require('express');
const router = express.Router();
const purchaseOrderItemScheduleController = require('../../controllers/order/purchaseOrderItemScheduleController')

const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get('/', purchaseOrderItemScheduleController.list);
router.post('/', purchaseOrderItemScheduleController.createOrUpdate);

module.exports = router;