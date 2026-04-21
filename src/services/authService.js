const jwt = require("jsonwebtoken")
const userService = require("./userService")
const bcrypt = require("bcryptjs")
const otherDB = require("../utils/otherDB");
const moment = require("moment/moment");
const crypto = require("crypto");
const {sendOtp} = require("../utils/sendMail");
const generateToken = async (userData) => {
    const secretKey = process.env.JWT_SECRET
    const options = {
        expiresIn: "6h",
    }

    const token = jwt.sign(userData, secretKey, options)
    return token
}

exports.login = async (userLogin) => {
    const { email, password } = userLogin
    if (email != "") {
        let user = await userService.getUserByEmail(email)

        if (user) {
            if(!user.status){
                const err = new Error("User account is inactive");
                err.statusCode = 403;
                throw err;
            }

            // Check if username and password match
            const comparedPassword = await bcrypt.compare(
                password,
                user.password
            )

            // Check delegation
            let temporaryAccess = {}
            const now = Math.floor(Date.now() / 1000);

            const delegation = await otherDB.getOtherDB(
                `SELECT * FROM public.authority
                 WHERE "delegationId" = $1
                   AND ("startDate" <= to_timestamp($2)
                     AND "endDate" >= to_timestamp($3))`,
                process.env.DB_PMD,
                [user.user_code, now, now]
            );

            if(delegation){
                for(let i of delegation){
                    const user_code = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "positionId"=$1`, process.env.DB_PMD, [i.id])
                    const userDelegation = await userService.getUserByCode(user_code[0].id)
                    userDelegation.roles.map((item) => {
                        if(!temporaryAccess[item.role_code]){
                            temporaryAccess[item.role_code] = item.role_code
                        }
                    })
                }
            }
 
            if (email === user.email && comparedPassword) {
                const roleAndPermission = await userService.getListRolePermission(user.user_code)
                user.setDataValue('temporaryAccess', temporaryAccess)
                const userJSON = user.toJSON()
                delete userJSON.password

                // Generate JWT token
                const token = await generateToken(userJSON)

                return {
                    token: token,
                    user: roleAndPermission.user,
                    userHasRoles: roleAndPermission.userHasRoles,
                    userHasPermissions: roleAndPermission.userHasPermissions,
                    temporaryAccess: temporaryAccess,
                }
            } else {
                const err = new Error("Invalid username or password!");
                err.statusCode = 401;
                throw err;
            }
        } else {
            const err = new Error("Invalid username or password!");
            err.statusCode = 404;
            throw err;
        }
    } else {
        const err = new Error("Username and password cannot be empty!");
        err.statusCode = 400;
        throw err;
    }
}

const store = new Map();
const OTP_EXPIRES_SECONDS = 15 * 60

exports.sendOTP = async (req) => {
    try {
        const userVendor = await otherDB.getOtherDB(`SELECT * FROM public.vendor_account WHERE email=$1`, process.env.DB_VERA, [req.body.email])
        if(!userVendor[0].email) {
            const err = new Error("Account not registered yet");
            err.statusCode = 404;
            throw err;
        }

        const now = Date.now();
        const salt = crypto.randomBytes(16).toString('hex')
        const generateOtp = String(Math.floor(100000 + Math.random() * 900000))
        const hashOtp = crypto.scryptSync(generateOtp, salt, 32).toString('hex');
        const expiresAt = now + OTP_EXPIRES_SECONDS * 1000;
        store.set(req.body.email.toLowerCase(), {
            hashOtp,
            salt,
            expiresAt,
            lastSentAt: now,
            attempts: 0,
        });
        return await sendOtp(req.body.email.toLowerCase(), generateOtp)
    } catch (e) {
        const err = new Error("Failed to send OTP");
        err.statusCode = 500;
        throw err;
    }
}

exports.verifyOTP = async (req, res) => {
    try {
        const email = req.body.email.toLowerCase();
        const record = store.get(email);

        if (!record) {
            const err = new Error("OTP not found");
            err.statusCode = 404;
            throw err;
        }

        if (Date.now() > record.expiresAt) {
            store.delete(email);
            const err = new Error("OTP is expired");
            err.statusCode = 410;
            throw err;
        }

        if (record.attempts >= 5) {
            const err = new Error("Too many attempts");
            err.statusCode = 429;
            throw err;
        }

        const inputHash = crypto
            .scryptSync(req.body.otp, record.salt, 32)
            .toString('hex');

        const isMatch = crypto.timingSafeEqual(
            Buffer.from(inputHash, 'hex'),
            Buffer.from(record.hashOtp, 'hex')
        );

        record.attempts += 1;

        if (!isMatch) {
            const err = new Error("Invalid OTP");
            err.statusCode = 401;
            throw err;
        }

        store.delete(email);

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully"
        });

    } catch (e) {
        const err = new Error(e.message || "Verification failed");
        err.statusCode = e.statusCode || 500;
        throw err;
    }
};

exports.loginAzure = async (userLogin) => {
    const { email, password } = userLogin
    if (email != "") {
        const user = await userService.getUserByEmail(email)
        if (user) {
            const roleAndPermission = await userService.getListRolePermission(user.user_code)

            // Check delegation
            let temporaryAccess = {}
            const delegation = await otherDB.getOtherDB(`SELECT * FROM public.authority WHERE "delegationId"=$1 AND ("startDate" <= to_timestamp($2 / 1000) AND "endDate" >= to_timestamp($3 / 1000))`, process.env.DB_PMD, [user.user_code, moment.now(), moment.now()])

            if(delegation){
                for(let i of delegation){
                    const user_code = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "positionId"=$1`, process.env.DB_PMD, [i.id])
                    const userDelegation = await userService.getUserByCode(user_code[0].id)
                    userDelegation.roles.map((item) => {
                        if(!temporaryAccess[item.role_code]){
                            temporaryAccess[item.role_code] = item.role_code
                        }
                    })
                }
            }
            user.setDataValue('temporaryAccess', temporaryAccess)
            const userJSON = user.toJSON()
            delete userJSON.password

            // Generate JWT token
            const token = await generateToken(user)

            const jwtResult = {
                token: token,
                user: roleAndPermission.user,
                userHasRoles: roleAndPermission.userHasRoles,
                userHasPermissions: roleAndPermission.userHasPermissions,
                temporaryAccess: temporaryAccess,
            }

            return jwtResult
        } else {
            const err = new Error("Invalid username or password!");
            err.statusCode = 401;
            throw err;
        }
    } else {
        const err = new Error("Username and password cannot be empty!");
        err.statusCode = 400;
        throw err;
    }
}