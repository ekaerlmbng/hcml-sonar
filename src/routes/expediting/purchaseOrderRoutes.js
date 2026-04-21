const express = require('express');
const router = express.Router();
const purchaseOrderController = require('../../controllers/expediting/purchaseOrderController')

const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get('/', permissionMiddleware(["purchase-order-view", "expediting-view", "inventory-marketplace-view"]), purchaseOrderController.view);

module.exports = router;