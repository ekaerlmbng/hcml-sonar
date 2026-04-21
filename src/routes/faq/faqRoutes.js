const express = require("express")
const faqController = require("../../controllers/faq/faqController")
const router = express.Router()

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../middlewares/permissionMiddleware")

router.get("/", permissionMiddleware(["faq-view"]), faqController.getAllFaq)
router.post( "/create", permissionMiddleware(["faq-create"]), faqController.createFaq )
router.get("/:id", faqController.getFaq)
router.patch( "/:id", permissionMiddleware(["faq-update"]), faqController.updateFaq )
router.delete( "/:id", permissionMiddleware(["faq-delete"]), faqController.deleteFaq )

module.exports = router
