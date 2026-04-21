const express = require('express');
const router = express.Router();
const settingController = require('../controllers/generalSettings/settings/settingController');
const userController = require("../controllers/userController");

router.get('/banner-login', settingController.getBannerLogin);

module.exports = router