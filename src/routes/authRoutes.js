const express = require("express")
const router = express.Router()
const authController = require("../controllers/authController")
const authMiddleware = require("../middlewares/authMiddleware")
const rateLimit = require("express-rate-limit");
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { message: "Too many attempts. Please try again later." },
    standardHeaders: true,
    legacyHeaders: false,
})

router.post("/login", limiter, authController.login)
router.get('/login-with-azure', authController.loginWithAzure);
router.post('/callback', authController.callback);
router.post("/send-otp", limiter, authController.sendOtp)
router.post("/verify-otp", limiter, authController.verifyOTP)
router.get("/logout", authMiddleware, authController.logout)

module.exports = router
