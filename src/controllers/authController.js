const { success, fail } = require("../utils/response")
const authService = require("../services/authService")
const userService = require("../services/userService")
const otherDB = require("../utils/otherDB")
const { serviceProvider, identityProvider } = require("../config/azure")
const bcrypt = require("bcryptjs");
const { sendOtp } = require("../utils/sendMail");
const crypto = require('crypto');


exports.login = async (req, res, next) => {
    try {
        const token = await authService.login(req.body)
        success(res, 200, "Authentication successful!", token)
    } catch (error) {
        next(error)
    }
}

exports.sendOtp = async (req, res, next) => {
    try {
        const result = await authService.sendOTP(req)
        success(res, 200, "Send OTP successful!", result)
    } catch (error) {
        next(error)
    }
}

exports.verifyOTP = async (req, res, next) => {
    try {
        const result = await authService.verifyOTP(req)
        if (result) {
            const user = await userService.getUserByEmail(req.body.email)

            // Get From Vera
            const userVendor = await otherDB.getOtherDB(`SELECT * FROM public.vendor_account WHERE email=$1`, process.env.DB_VERA, [req.body.email])
            if (!userVendor) {
                return fail(res, 404, 'Account not registered yet')
            }

            const randomPassword = generateStrongPassword();

            if (!user) {
                req.body = {
                    username: userVendor[0].email,
                    name: userVendor[0].name,
                    email: userVendor[0].email,
                    vendor_number: userVendor[0].vendor_infoId,
                    password: randomPassword,
                    roles: 'vendor'
                }

                await userService.createUser(req)
            } else {
                req.body = {
                    username: userVendor[0].email,
                    name: userVendor[0].name,
                    email: userVendor[0].email,
                    vendor_number: userVendor[0].vendor_infoId,
                    password: randomPassword,
                }

                req.params.code = user.user_code
                req.user = user
                await userService.updateUser(req)
            }

            const token = await authService.login(req.body)
            success(res, 200, "Verify OTP successfuly!", token)
        }
    } catch (error) {
        next(error)
    }
}

exports.loginWithAzure = async (req, res, next) => {
    serviceProvider.create_login_request_url(identityProvider, {}, (err, request) => {
        try {
            success(res, 200, "Azure Portal", request)
        } catch (error) {
            next(error)
        }
    });
}

exports.logout = async (req, res, next) => {
    try {
        await authService.updateTokenVersion(req)
        success(res, 200, "Logout successfully")
    } catch (error) {
        next(error)
    }
}

exports.callback = async (req, res, next) => {
    serviceProvider.post_assert(identityProvider, { request_body: req.body }, async (err, response) => {
        try {
            const userHCML = await otherDB.getOtherDB(`SELECT * FROM employee_view WHERE LOWER(email)=$1`, process.env.DB_PMD, [response.user.email.toLowerCase()])
            if (!userHCML) {
                fail(res, 500, 'User not found!')
            }
            // Create Or Update User
            let user = await userService.getUserByEmail(userHCML[0].email)
            if (!user) {
                const randomPassword = generateStrongPassword();
                req.body = {
                    user_code: userHCML[0].id,
                    username: userHCML[0].email,
                    name: userHCML[0].name,
                    email: userHCML[0].email,
                    password: randomPassword,
                    roles: 'viewer'
                }

                user = await userService.createUser(req)
            } else {
                req.body = {
                    user_code: userHCML[0].id,
                    username: userHCML[0].email,
                    name: userHCML[0].name,
                    email: userHCML[0].email,
                }

                req.params.code = user.user_code
                req.user = user
                user = await userService.updateUser(req)
            }

            const authData = await authService.loginAzure(req.body)

            const userAuth = {
                token: authData.token,
                user_code: authData.user.user_code,
                temporaryAccess: authData.temporaryAccess
            }
            const userAuthData = JSON.stringify(userAuth)
            const option = {
                httpOnly: false,
                secure: true,
                // path: '/',
                domain: '.ind.root',
                sameSite: 'None'
            }
            // return success(res, 200, "Azure Portal", userAuthData)
            res.cookie('userAuth', userAuthData, option);
            res.redirect("https://invimart-dev.ind.root/azure-redirect")
        } catch (error) {
            // return next(error)
            res.redirect("https://invimart-dev.ind.root/unauthorized")
        }
    });
}

function getRandomChar(set) {
    return set[crypto.randomInt(0, set.length)];
}

function generateStrongPassword(length = 16) {
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const number = '0123456789';
    const symbol = '!@#$%^&*()_+-=';

    const all = upper + lower + number + symbol;

    let password = [
        getRandomChar(upper),
        getRandomChar(lower),
        getRandomChar(number),
        getRandomChar(symbol),
    ];

    for (let i = password.length; i < length; i++) {
        password.push(getRandomChar(all));
    }

    return password.sort(() => 0.5 - Math.random()).join('');
}