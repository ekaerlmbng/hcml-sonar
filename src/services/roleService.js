const { Op, where } = require("sequelize")
const models = require("../models")
const pagination = require("../utils/pagination")
const { sequelize } = require("../config/database")

exports.getAllRolePagination = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { role_code: { [Op.iLike]: `%${search}%` } },
            { role_name: { [Op.iLike]: `%${search}%` } },
            { created_by: { [Op.iLike]: `%${search}%` } },
            { updated_by: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Role, query, req)

    return data
}

exports.getAllRole = async () => {
    return await models.Role.findAll()
}

function generateUniqueRoleCode() {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    let randomString = ""

    for (let i = 0; i < 7; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length)
        randomString += characters[randomIndex]
    }
    return `R${randomString}`
}

exports.createRole = async (req) => {
    const { role_name, permissions } = req.body
    const user = req.user

    const checkRoleNmae = await models.Role.findOne({
        where: { role_name },
    })

    if (checkRoleNmae) {
        const err = new Error("role and permissions is already registered");
        err.statusCode = 409;
        throw err;
    }

    // Start a transaction
    const transaction = await sequelize.transaction()

    try {
        let role_code
        let existingRoleCode
        do {
            role_code = generateUniqueRoleCode()
            existingRoleCode = await models.Role.findOne({
                where: { role_code },
            })
        } while (existingRoleCode)
        // Create a new role
        const newRole = await models.Role.create(
            {
                role_code,
                role_name,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        // Create Role has Permission
        if (permissions && permissions.length > 0) {
            const rolePermissions = permissions.map((permission_code) => ({
                role_code,
                permission_code,
            }))

            await models.RoleHasPermission.bulkCreate(rolePermissions, {
                transaction,
                req,
                models,
            })
        }

        await transaction.commit()

        return newRole
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.getRoleByCode = async (code) => {
    const role = await models.Role.findOne({
        where: {
            role_code: code,
        },
        include: [
            {
                model: models.Permission,
                as: "permissions",
                attributes: ["permission_code", "permission_name"],
            },
        ],
    })

    if (role) {
        return role
    } else {
        const err = new Error("role not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.updateRole = async (req) => {
    const { role_name, permissions } = req.body
    const user = req.user

    // Start a transaction
    const transaction = await sequelize.transaction()
    try {
        const roleExist = await models.Role.findOne({
            where: {
                role_code: req.params.code,
            },
        })

        if (!roleExist) {
            const err = new Error("role not found");
            err.statusCode = 404;
            throw err;
        }

        const checkRoleNmae = await models.Role.findOne({
            where: {
                role_name: {
                    [Op.eq]: role_name,
                },
                role_code: {
                    [Op.ne]: roleExist.role_code,
                },
            },
        })

        if (checkRoleNmae) {
            const err = new Error("role is already registered");
            err.statusCode = 409;
            throw err;
        }

        const [updated, [updatedRole]] = await models.Role.update(
            {
                role_name,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            {
                where: { role_code: req.params.code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        // Remove existing permissions
        await models.RoleHasPermission.destroy({
            where: { role_code: roleExist.role_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (permissions && permissions.length > 0) {
            const rolePermissions = permissions.map((permission_code) => ({
                role_code: roleExist.role_code,
                permission_code,
            }))

            await models.RoleHasPermission.bulkCreate(rolePermissions, {
                transaction,
                req,
                models,
            })
        }

        await transaction.commit()

        return updatedRole
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.deleteRole = async (req) => {
    const code = req.params.code
    const transaction = await sequelize.transaction()

    try {
        // Remove existing permissions
        await models.RoleHasPermission.destroy({
            where: { role_code: code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        // Remove existing permissions
        await models.UserHasRole.destroy({
            where: { role_code: code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        const deleted = await models.Role.destroy({
            where: { role_code: code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            const err = new Error("role not found or already deleted");
            err.statusCode = 404;
            throw err;
        }

        await transaction.commit()

        return { message: "role deleted successfully" }
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.copyRole = async (req) => {
    const user = req.user

    const baseRole = await models.Role.findOne({
        where: { role_code: req.params.code },
        include: {
            model: models.Permission,
            as: "permissions",
            attributes: ["permission_code"],
            through: {
                as: "role_has_permissions",
                attributes: [],
            },
        },
    })

    if (!baseRole) {
        const err = new Error("role not found");
        err.statusCode = 404;
        throw err;
    }

    // Start a transaction
    const transaction = await sequelize.transaction()

    try {
        let role_code
        let existingRoleCode
        do {
            role_code = generateUniqueRoleCode()
            existingRoleCode = await models.Role.findOne({
                where: { role_code },
            })
        } while (existingRoleCode)

        // Create a new role
        const newRole = await models.Role.create(
            {
                role_code,
                role_name: baseRole.role_name,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        // Create Role has Permission
        if (baseRole.permissions && baseRole.permissions.length > 0) {
            const rolePermissions = baseRole.permissions.map((permission) => ({
                role_code,
                permission_code: permission.permission_code,
            }))

            await models.RoleHasPermission.bulkCreate(rolePermissions, {
                transaction,
                req,
                models,
            })
        }

        await transaction.commit()

        return newRole
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
