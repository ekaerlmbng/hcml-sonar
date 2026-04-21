const userService = require("../services/userService")
const {
    createUserValidator,
    updateUserValidator,
} = require("../validators/userValidator")
const validate = require("../middlewares/validationMiddleware")
const { success, fail } = require("../utils/response")

const { createUploader, runUpload } = require("../utils/bindingMulter");

const upload = createUploader({
    allowedFields: {
        user_image: { type: "image" },
    },
});

exports.getAllUsers = async (req, res, next) => {
    try {
        const users = await userService.getAllUsers(req)
        success(res, 200, "User retrieved successfully", users)
    } catch (error) {
        next(error)
    }
}

exports.createUser = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'user_image', maxCount: 1 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    createUserValidator,
    validate,
    async (req, res, next) => {
        try {
            const user = await userService.createUser(req)
            success(res, 200, "User created successfully", user)
        } catch (error) {
            next(error)
        }
    },
]

exports.changeStatusUser = async (req, res, next) => {
    try {
        const users = await userService.changeStatusUser(req)
        success(res, 200, "User status changed successfully", users)
    } catch (error) {
        next(error)
    }
}

exports.getUserByCode = async (req, res, next) => {
    try {
        const user = await userService.getUserByCode(req.params.code)
        success(res, 200, "role retrieved successfully", user)
    } catch (error) {
        next(error)
    }
}

exports.updateUser = [
    async (req, res, next) => {
        try {
            await runUpload(req, res, upload.fields([
                { name: 'user_image', maxCount: 10 },
            ]));

            next();
        } catch (err) {
            return next(err);
        }
    },
    updateUserValidator,
    validate,
    async (req, res, next) => {
        try {
            const response = await userService.updateUser(req)
            success(res, 200, "User created successfully", response.user)
        } catch (error) {
            next(error)
        }
    },
]

exports.getOtherDB = async (req, res, next) => {
    try {
        const user = await userService.getOtherDB()
        success(res, 200, "users retrieved successfully", user)
    } catch (error) {
        next(error)
    }
}

exports.getRolePermission = async (req, res, next) => {
    try {
        const user = await userService.getListRolePermission(req.params.user_code)
        success(res, 200, "users retrieved successfully", user)
    } catch (error) {
        next(error)
    }
}

exports.listUserPMD = async (req, res, next) => {
    try {
        const user = await userService.listUserPMD(req, res)
        success(res, 200, "users pmd retrieved successfully", user)
    } catch (error) {
        next(error)
    }
}
