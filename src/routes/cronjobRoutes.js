const express = require("express")
const router = express.Router()
const euMaterialController = require("../controllers/itemCatalog/euMaterialController")

router.get('/material-po/:token', euMaterialController.cron);

module.exports = router
