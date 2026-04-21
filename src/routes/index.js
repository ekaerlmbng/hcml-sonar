const express = require("express")
const router = express.Router()

// Middleware ini diperuntukan untuk mengecek apakah sudah login atau belum
const authMiddleware = require("../middlewares/authMiddleware")

// Middleware ini diperuntukan untuk menyimpan semua aktifitas
const activityLogMiddleware = require("../middlewares/activityLogMiddleware")

// Route setiap menu
const mailCronjobRoutes = require("./mailCronjobRoutes")
const authRoutes = require("./authRoutes")
const userRoutes = require("./userRoutes")
const settingRoutes = require("./generalSettings/settings/settingRoutes")
const menuRoutes = require("./generalSettings/manageMenu/menuRoutes")
const subMenuRoutes = require("./generalSettings/manageMenu/subMenuRoutes")
const notificationRoutes = require("./dashboard/notificationRoutes")
const faqRoutes = require("./faq/faqRoutes")
const permissionRoutes = require("./permissionRoutes")
const roleRoutes = require("./roleRoutes")
const workflowRoutes = require("./generalSettings/workflowApproval/workflowRoutes")
const workflowConfigRoutes = require("./generalSettings/workflowApproval/workflowConfigRoutes")
const mailTemplateRoutes = require("./generalSettings/workflowApproval/mailTemplateRoutes")
const notificationTemplateRoute = require("./generalSettings/workflowApproval/notificationTemplateRoute")
const scriptRoutes = require("./generalSettings/workflowApproval/scriptRoutes")
const taskRoutes = require("./generalSettings/workflowApproval/taskRoutes")
const tableObjectRoutes = require("./generalSettings/workflowApproval/tableObjectRoutes")
const taskMenuRoutes = require("./generalSettings/workflowApproval/taskMenuRoutes")
const activityLogRoutes = require("./activityLogRoutes")
const auditRoutes = require("./auditRoutes")
const transactionLogRoutes = require("./transactionLogRoutes")
const euMaterialRoutes = require("./itemCatalog/euMaterialRoutes")
const euValuationRoutes = require("./itemCatalog/euValuationRoutes")
const euPlantRoutes = require("./itemCatalog/euPlantRoutes")
const euLocationRoutes = require("./itemCatalog/euLocationRoutes")
const euMaterialImageRoutes = require("./itemCatalog/euMaterialImageRoutes")
const myTaskRoutes = require("./myTask/myTaskRoutes")
const euColloquialRoutes = require("./itemCatalog/euColloquialRoutes")
const euManufacturerRoutes = require("./itemCatalog/euManufacturerRoutes")
const euCharacteristicValueRoutes = require("./itemCatalog/euCharacteristicValueRoutes")
const exportRoutes = require("./exportRoutes")
const cronjobRoutes = require("./cronjobRoutes")
const imageRoutes = require("./imageRoutes")

router.use("/mail-cronjobs", mailCronjobRoutes)
router.use("/cronjob", cronjobRoutes)
router.use("/auth", authRoutes)
router.use("/users", authMiddleware, activityLogMiddleware, userRoutes)
router.use("/settings", authMiddleware, activityLogMiddleware, settingRoutes)
router.use("/menus", authMiddleware, activityLogMiddleware, menuRoutes)
router.use("/sub-menus", authMiddleware, activityLogMiddleware, subMenuRoutes)
router.use(
    "/notification",
    authMiddleware,
    activityLogMiddleware,
    notificationRoutes
)
router.use(
    "/faqs",
    authMiddleware,
    activityLogMiddleware,
    faqRoutes
)
router.use(
    "/permissions",
    authMiddleware,
    activityLogMiddleware,
    permissionRoutes
)
router.use(
    "/roles",
    authMiddleware,
    activityLogMiddleware,
    roleRoutes
)
router.use(
    "/workflows",
    authMiddleware,
    activityLogMiddleware,
    workflowRoutes
)
router.use(
    "/workflow-config",
    authMiddleware,
    activityLogMiddleware,
    workflowConfigRoutes
)
router.use(
    "/mail-templates",
    authMiddleware,
    activityLogMiddleware,
    mailTemplateRoutes
)
router.use(
    "/scripts",
    authMiddleware,
    activityLogMiddleware,
    scriptRoutes
)
router.use(
    "/tasks",
    authMiddleware,
    activityLogMiddleware,
    taskRoutes
)
router.use(
    "/table-objects",
    authMiddleware,
    activityLogMiddleware,
    tableObjectRoutes
)
router.use(
    "/task-menus",
    authMiddleware,
    activityLogMiddleware,
    taskMenuRoutes
)
router.use(
    "/activity-logs",
    authMiddleware,
    activityLogMiddleware,
    activityLogRoutes
)
router.use(
    "/audits",
    authMiddleware,
    activityLogMiddleware,
    auditRoutes
)
router.use(
    "/transaction-logs",
    authMiddleware,
    activityLogMiddleware,
    transactionLogRoutes
)

router.use(
    "/eu-materials",
    authMiddleware,
    activityLogMiddleware,
    euMaterialRoutes
)
router.use(
    "/eu-plants",
    authMiddleware,
    activityLogMiddleware,
    euPlantRoutes
)
router.use(
    "/eu-locations",
    authMiddleware,
    activityLogMiddleware,
    euLocationRoutes
)
router.use(
    "/eu-valuations",
    authMiddleware,
    activityLogMiddleware,
    euValuationRoutes
)
router.use(
    "/notification-templates",
    authMiddleware,
    activityLogMiddleware,
    notificationTemplateRoute
)
router.use(
    "/eu-material-images",
    authMiddleware,
    activityLogMiddleware,
    euMaterialImageRoutes
)
router.use(
    "/eu-colloquials",
    authMiddleware,
    activityLogMiddleware,
    euColloquialRoutes
)
router.use(
    "/eu-manufacturers",
    authMiddleware,
    activityLogMiddleware,
    euManufacturerRoutes
)
router.use(
    "/eu-characteristic-value",
    authMiddleware,
    activityLogMiddleware,
    euCharacteristicValueRoutes
)
router.use(
    "/export",
    authMiddleware,
    activityLogMiddleware,
    exportRoutes
)
router.use("/image", imageRoutes)

// SAP
const sapConnectionRoute = require("./sap/sapConnectionRoute")
const sapSyncRoute = require("./sap/sapSyncRoute")
const sapSyncParamRoute = require("./sap/sapSyncParamRoute")
const sapSyncParamMappingRoute = require("./sap/sapSyncParamMappingRoute")
const sapIntegrationRoutes = require("./sap/sapIntegrationRoutes")
const sapSyncTaskRoutes = require("./sap/sapSyncTaskRoutes")
const sapSyncLogRoute = require("./sap/sapSyncLogRoute")

router.use(
    "/sap-connections",
    authMiddleware,
    activityLogMiddleware,
    sapConnectionRoute
)
router.use(
    "/sap-syncs",
    authMiddleware,
    activityLogMiddleware,
    sapSyncRoute
)
router.use(
    "/sap-sync-params",
    authMiddleware,
    activityLogMiddleware,
    sapSyncParamRoute
)
router.use(
    "/sap-sync-param-mappings",
    authMiddleware,
    activityLogMiddleware,
    sapSyncParamMappingRoute
)
router.use(
    "/sap-integrations",
    authMiddleware,
    activityLogMiddleware,
    sapIntegrationRoutes
)
router.use(
    "/sap-sync-tasks",
    authMiddleware,
    activityLogMiddleware,
    sapSyncTaskRoutes
)
router.use(
    "/sap-sync-logs",
    authMiddleware,
    activityLogMiddleware,
    sapSyncLogRoute
)

// Start General Master Data
const materialTypeRoutes = require("./generalMasterData/materialTypeRoutes")
const materialGroupRoutes = require("./generalMasterData/materialGroupRoutes")
const uomRoutes = require("./generalMasterData/uomRoutes")
const plantRoutes = require("./generalMasterData/plantRoutes")
const plantLocationRoutes = require("./generalMasterData/plantLocationRoutes")
const functionalLocationRoutes = require("./generalMasterData/functionalLocationRoutes")
const equipmentRoutes = require("./generalMasterData/equipmentRoutes")
const mainWorkCenterRoutes = require("./generalMasterData/mainWorkCenterRoutes")
const priorityTypeRoutes = require("./generalMasterData/priorityTypeRoutes")
const activityTypeRoutes = require("./generalMasterData/activityTypeRoutes")
const priorityRoutes = require("./generalMasterData/priorityRoutes")
const orderTypeRoutes = require("./generalMasterData/orderTypeRoutes")
const orderTypeActivityTypeRoutes = require("./generalMasterData/orderTypeActivityTypeRoutes")
const plannerGroupRoutes = require("./generalMasterData/plannerGroupRoutes")
const costCenterRoutes = require("./generalMasterData/costCenterRoutes")
const recipientRoutes = require("./generalMasterData/recipientRoutes")
const glAccountRoutes = require("./generalMasterData/glAccountRoutes")
const wbsElementRoutes = require("./generalMasterData/wbsElementRoutes")
const mrpTypeRoutes = require("./generalMasterData/mrpTypeRoutes")
const manufacturRoutes = require("./generalMasterData/manufacturRoutes")
const purhcasingGroupRoutes = require("./generalMasterData/purhcasingGroupRoutes")
const departementRoutes = require("./generalMasterData/departementRoutes")

router.use("/material-types", authMiddleware, activityLogMiddleware, materialTypeRoutes)
router.use("/material-groups",authMiddleware,activityLogMiddleware,materialGroupRoutes)
router.use("/uoms",authMiddleware,activityLogMiddleware,uomRoutes)
router.use("/plants",authMiddleware,activityLogMiddleware,plantRoutes)
router.use("/plant-locations",authMiddleware,activityLogMiddleware,plantLocationRoutes)
router.use("/functional-locations",authMiddleware,activityLogMiddleware,functionalLocationRoutes)
router.use("/equipments",authMiddleware,activityLogMiddleware,equipmentRoutes)
router.use("/main-work-centers",authMiddleware,activityLogMiddleware,mainWorkCenterRoutes)
router.use("/priority-types",authMiddleware,activityLogMiddleware,priorityTypeRoutes)
router.use("/activity-types",authMiddleware,activityLogMiddleware,activityTypeRoutes)
router.use("/priorities",authMiddleware,activityLogMiddleware,priorityRoutes)
router.use("/order-types",authMiddleware,activityLogMiddleware,orderTypeRoutes)
router.use("/order-type-activity-types",authMiddleware,activityLogMiddleware,orderTypeActivityTypeRoutes)
router.use("/planner-groups",authMiddleware,activityLogMiddleware,plannerGroupRoutes)
router.use("/cost-centers",authMiddleware,activityLogMiddleware,costCenterRoutes)
router.use("/recipients",authMiddleware,activityLogMiddleware,recipientRoutes)
router.use("/gl-accounts",authMiddleware,activityLogMiddleware,glAccountRoutes)
router.use("/wbs-elements",authMiddleware,activityLogMiddleware,wbsElementRoutes)
router.use("/mrp-types", authMiddleware, activityLogMiddleware, mrpTypeRoutes)
router.use("/manufactures", authMiddleware, activityLogMiddleware, manufacturRoutes)
router.use("/purchasing-groups", authMiddleware, activityLogMiddleware, purhcasingGroupRoutes)
router.use("/departements", authMiddleware, activityLogMiddleware, departementRoutes)
// End General Master Data

// Cart & Checkout
const cartRoutes = require("./cartRoutes")
const orderRoute = require("./order/orderRoute")
const purchaseOrderItemScheduleRoute = require("./order/purchaseOrderItemScheduleRoutes")

router.use("/carts", authMiddleware, activityLogMiddleware, cartRoutes)
router.use("/orders", authMiddleware, activityLogMiddleware, orderRoute)
router.use("/purchase-order-item-schedules", authMiddleware, activityLogMiddleware, purchaseOrderItemScheduleRoute)
router.use("/my-task", authMiddleware, activityLogMiddleware, myTaskRoutes)

// Expediting & Scheduling Receiver
const purchaseOrderRoutes = require("./expediting/purchaseOrderRoutes")
const expeditingRoutes = require("./expediting/expeditingRoutes")
const expeditingPackagingRoutes = require("./expediting/expeditingPackagingRoutes")

router.use("/purchase-orders", authMiddleware, activityLogMiddleware, purchaseOrderRoutes)
router.use("/expediting", authMiddleware, activityLogMiddleware, expeditingRoutes)
router.use("/expediting-packagings", authMiddleware, activityLogMiddleware, expeditingPackagingRoutes)

// start no auth routes
const noAuthRoutes = require("./noAuthRoutes")
router.use("/no-auth", noAuthRoutes)
// end

// START MCR

// Start Dictionary
const dictionaryRoutes = require("./dictionary")
router.use("/dictionary", authMiddleware, activityLogMiddleware, dictionaryRoutes)
// End Dictionary

//Start Request Pool
const requestPoolRoutes = require("./requestPool")
router.use("/request-pool", authMiddleware, activityLogMiddleware, requestPoolRoutes)
//End Request Pool

// Start General Master Data
const generalMasterDataRoutes = require("./generalMasterData")
router.use("/general-master-data",authMiddleware,activityLogMiddleware,generalMasterDataRoutes)
// End General Master Data

// Start Navbar
const navbarRoutes = require("./navbar")
router.use("/navbar",authMiddleware,activityLogMiddleware,navbarRoutes)
// End General Master Data

// END MCR

module.exports = router