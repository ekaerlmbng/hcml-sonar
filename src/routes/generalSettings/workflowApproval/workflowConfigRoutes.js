const express = require("express")
const router = express.Router()
const workflowConfigController = require("../../../controllers/generalSettings/workflowApproval/workflowConfigController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.post("/start", permissionMiddleware(["workorder-create", "expediting-create", "user-form-send"]), workflowConfigController.start)
router.post(
    "/approve",
    permissionMiddleware([
        "workorder-approve",
        "workorder-process",
        "workorder-resend",
        "workorder-receive",
        "expediting-approve",
        "expediting-resend",
        "expediting-receive",
        "user-form-approve",
        "user-form-resend",
        "cat-form-approve",
    ]), workflowConfigController.approve)
router.post(
    "/send_back", permissionMiddleware([
        "workorder-resend",
        "workorder-process",
        "workorder-send-back",
        "expediting-resend",
        "expediting-send-back",
        "user-form-send-back",
        "cat-form-send-back"
    ]), workflowConfigController.send_back)
router.post(
    "/reject", permissionMiddleware([
        "workorder-resend",
        "workorder-process",
        "workorder-reject",
        "expediting-resend",
        "expediting-reject",
        "user-form-reject",
        "cat-form-reject"
    ]), workflowConfigController.reject)
router.post("/find-approval", workflowConfigController.findApproval)

module.exports = router
