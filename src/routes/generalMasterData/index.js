const express = require("express");
const router = express.Router()

const clientRoutes = require("./clientRoutes");
const companyRoutes = require("./companyRoutes");
const profitCenterRoutes = require("./profitCenterRoutes");
const manrefTypeRoutes = require("./manrefTypeRoutes");
const sourceTypeRoutes = require("./sourceTypeRoutes");
const valuationClassRoutes = require("./valuationClassRoutes");

router.use("/clients",clientRoutes)
router.use("/companies", companyRoutes)
router.use("/profit-centers", profitCenterRoutes)
router.use("/manref-types", manrefTypeRoutes)
router.use("/source-types", sourceTypeRoutes)
router.use("/valuation-class", valuationClassRoutes)

module.exports = router;
