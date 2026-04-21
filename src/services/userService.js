const models = require("../models")
const bcrypt = require("bcryptjs")
const pagination = require("../utils/pagination")
const { sequelize } = require("../config/database")
const { Op } = require("sequelize")
const generateCode = require("../helpers/generateCode")
const otherDB = require("../utils/otherDB");
const { Client } = require("pg")
const {uploadBinary} = require("../utils/webhookSharepoint");

exports.getAllUsers = async (req) => {
    const {
        user_code,
        username,
        name,
        supervisor,
        status,
        role_code,
        created_by,
        updated_by,
        getSource,
        email
    } = req.query
    const whereClause = {}
    const whereClauseRole = {}

    if (user_code) {
        whereClause.user_code = user_code
    }

    if (username) {
        whereClause.username = { [Op.iLike]: `%${username}%` }
    }

    if (name) {
        whereClause[Op.or] = [
            { name: { [Op.iLike]: `%${name}%` } },
            { email: { [Op.iLike]: `%${name}%` } },
        ]
    }

    if (supervisor) {
        whereClause.supervisor = { [Op.iLike]: `%${supervisor}%` }
    }

    if (status) {
        whereClause.status = status
    }

    if (created_by) {
        whereClause.created_by = { [Op.iLike]: `%${created_by}%` }
    }

    if (updated_by) {
        whereClause.updated_by = { [Op.iLike]: `%${updated_by}%` }
    }

    if (email) {
        whereClause.email = { [Op.iLike]: `%${email}%` }
    }

    if(getSource){
        if(getSource !== 'all' || getSource === 'vendor' || getSource === 'hcml'){
            if(getSource === 'vendor'){
                whereClause.vendor_number = {
                    [Op.and]: [
                        { [Op.not]: null },
                        { [Op.not]: '0000000000' }
                    ]
                }

            } else {
                whereClauseRole.role_code = (getSource === 'vendor') ? getSource : (getSource === 'hcml') ? {[Op.not]: 'vendor'} : ''
            }
        }
    }

    if (role_code && role_code.length > 0) {
        const roleCodeArray = Array.isArray(role_code)
            ? role_code
            : [role_code].filter(Boolean)
        const usersWithRole = await models.User.findAll({
            include: [
                {
                    model: models.Role,
                    as: "roles",
                    attributes: ["role_code"],
                    where: {
                        role_code: { [Op.in]: roleCodeArray },
                    },
                    through: { attributes: [] },
                },
            ],
        })

        const userIds = usersWithRole.map((user) => user.id)
        whereClause.id = { [Op.in]: userIds }
    }

    const query = {
        where: whereClause,
        attributes: {
            exclude: ["password"],
        },
        include: [
            {
                model: models.Role,
                as: "roles",
                attributes: ["role_code", "role_name"],
                ...(Object.keys(whereClauseRole).length > 0 && { where: whereClauseRole }),
                through: { attributes: [] },
            },
            {
                model: models.Departement,
                as: "departements",
            },
        ],
        distinct: true,
    }

    const data = await pagination(models.User, query, req)

    return data
}

exports.getUserWithRole = async (email) => {
    const users = await models.User.findOne({
        where: { email: email },
        include: {
            model: models.Role,
            as: "roles",
            attributes: ["role_code", "role_name"],
            through: {
                as: "user_has_roles",
                attributes: [], // agar UserHasRole tidak muncul
            },
        },
    })

    return users
}

exports.getUserWithRolePermission = async (email) => {
    const users = await models.User.findOne({
        where: { email: email },
        include: {
            model: models.Role,
            as: "roles",
            attributes: ["role_code", "role_name"],
            through: {
                as: "user_has_roles",
                attributes: [], // agar UserHasRole tidak muncul
            },
            include: {
                model: models.Permission,
                as: "permissions",
                through: {
                    as: "role_has_permissions",
                    attributes: [], // agar UserHasRole tidak muncul
                },
            },
        },
    })
    return users
}

exports.createUser = async (req) => {
    const { username, name, email, password, supervisor, phone, roles, departement_id, vendor_number } = req.body
    const user = req.user
    let user_code = req.body.user_code

    if(!user_code){
        let existUserCode
        do {
            user_code = `U${generateCode.getCode()}`
            existUserCode = await models.User.findOne({
                where: { user_code },
            })
        } while (existUserCode)
    }

    // Check if the email is already registered
    const existingUser = await models.User.findOne({ where: { email } })
    if (existingUser) {
        const err = new Error("Email is already registered");
        err.statusCode = 409;
        throw err;
    }

    let uploadDocument = {}
    const uploadedFields = ['user_image']

    const transaction = await sequelize.transaction()
    try {
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10)

        uploadDocument = await uploadBinary(req, uploadedFields)

        // Create a new user
        const newUser = await models.User.create(
            {
                user_code: user_code,
                username,
                name,
                email,
                password: hashedPassword,
                supervisor,
                phone,
                status: 1,
                user_image: (req.files.user_image) ? JSON.stringify(uploadDocument.user_image[0]) : null,
                departement_id: (departement_id) ? departement_id : null,
                vendor_number: (vendor_number) ? vendor_number : null,
                created_by: user ? user.user_code : "system",
                updated_by: user ? user.user_code : "system",
            },
            { transaction, req, models }
        )

        // Create Role has Permission
        if (roles && roles.length > 0) {
            const roleCodeArray = Array.isArray(roles)
                ? roles
                : [roles].filter(Boolean)
            const userRoles = roleCodeArray.map((role_code) => ({
                user_code,
                role_code,
            }))

            await models.UserHasRole.bulkCreate(userRoles, {
                transaction,
                req,
                models,
            })
        }

        await transaction.commit()

        return newUser
    } catch (error) {

        await transaction.rollback()
        throw error
    }
}

exports.changeStatusUser = async (req) => {
    const { status } = req.body
    const code = req.params.code
    const transaction = await sequelize.transaction()

    try {
        const userExist = await models.User.findOne(
            {
                where: {
                    user_code: code,
                },
            },
            { transaction }
        )

        if (!userExist) {
            const err = new Error("User not found");
            err.statusCode = 404;
            throw err;
        }

        const [updated, [updatedUser]] = await models.User.update(
            {
                status,
            },
            {
                where: { user_code: userExist.user_code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        await transaction.commit()
        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.getUserByCode = async (code) => {
    const user = await models.User.findOne({
        where: {
            user_code: code,
        },
        attributes: {
            exclude: ["password"],
        },
        include: [
            {
                model: models.Role,
                as: "roles",
                attributes: ["role_code", "role_name"],
                through: {
                    as: "user_has_roles",
                    attributes: [],
                },
                include: [
                    {
                        model: models.Permission,
                        as: "permissions",
                        attributes: ["permission_code", "permission_name"],
                        through: {
                            as: "role_has_permissions",
                            attributes: [],
                        },
                    },
                ],
            },
            {
                model: models.Departement,
                as: "departements",
            }
        ],
    })

    if (user) {
        return user
    } else {
        const err = new Error("User not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.getUserByEmail = async (email) => {
    const user = await models.User.findOne({
        where: {
            email: email,
        },
    })

    return user
}

exports.updateUser = async (req) => {
    const { username, name, email, password, supervisor, phone, roles, departement_id } = req.body
    const user = req.user
    const userExist = await models.User.findOne({
        where: {
            user_code: req.params.code,
        },
    })
    if (!userExist) {
        const err = new Error("User not found");
        err.statusCode = 404;
        throw err;
    }

    // Check if the email is already registered
    if(email != userExist.email || username != userExist.username) {
        const existingUser = await models.User.findOne({
            where: {
                [Op.or]:{
                    email: email,
                    username:username
                }
            },
        })
        if (existingUser) {
            const err = new Error("Email or Username is already registered");
            err.statusCode = 409;
            throw err;
        }
    }

    let uploadDocument = {}
    const uploadedFields = ['user_image']

    const transaction = await sequelize.transaction()
    try {
        // Hash the password
        let hashedPassword = userExist.password
        if (password) {
            hashedPassword = await bcrypt.hash(password, 10)
        }

        uploadDocument = await uploadBinary(req, uploadedFields)

        const updateData = {
            username, 
            name, 
            email, 
            password: hashedPassword,
            supervisor,
            phone,
            status: 1,
            departement_id: (departement_id) ? departement_id : null,
            created_by: user.user_code,
            updated_by: user.user_code,
        }

        // Jika ada req.file, tambahkan user_image ke dalam updateData
        if (req.files.user_image) {
            updateData.user_image = (req.files.user_image) ? JSON.stringify(uploadDocument.user_image[0]) : null;
        }

        const [updated, [updatedUser]] = await models.User.update(updateData, {
                where: { user_code: req.params.code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        if (roles) {
            await models.UserHasRole.destroy({
                where: { user_code: userExist.user_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }
    
        // Create Role has Permission
        if (roles && roles.length > 0) {
            const roleCodeArray = Array.isArray(roles)
                ? roles
                : [roles].filter(Boolean)

            const userRoles = roleCodeArray.map((role_code) => ({
                user_code: userExist.user_code,
                role_code,
            }))

            await models.UserHasRole.bulkCreate(userRoles, {
                transaction,
                req,
                models,
            })
        }

        await transaction.commit()

        return {
            user: updatedUser,
        }
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.getListRolePermission = async (user_code) => {
    const user = await models.User.findOne({
        where: { user_code: user_code },
        attributes: {
            exclude: ["password"],
        },
        include: {
            model: models.Role,
            as: "roles",
            attributes: ["role_code", "role_name"],
            through: {
                as: "user_has_roles",
                attributes: [], // agar UserHasRole tidak muncul
            },
            include: {
                model: models.Permission,
                as: "permissions",
                through: {
                    as: "role_has_permissions",
                    attributes: [], // agar UserHasRole tidak muncul
                },
            },
        },
    })

    // Get Role
    const userHasRoles = user.roles.reduce((acc, role) => {
        acc[role.role_code] = role.role_code;
        return acc;
    }, {});

    // Get Permission
    const permissions = user.roles.flatMap(role =>
        role.permissions.map(permission => permission)
    );
    const userHasPermissions = permissions.reduce((acc, permission) => {
        acc[permission.permission_code] = permission.permission_code;
        return acc;
    }, {});

    return {
        user,
        userHasRoles,
        userHasPermissions
    }
}

exports.listUserPMD = async (req, res) => {
    const {name} = req.query
    if (name) {
        return await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE name ILIKE $1`, process.env.DB_PMD, [`%${name}%`])
    }
    return await otherDB.getOtherDB(`SELECT * FROM public.employee_view`, process.env.DB_PMD)
}

exports.cron = async () => {
    const user = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE email IS NOT NULL AND email <> ''`, process.env.DB_PMD)
    const connectionString = `postgres://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_DATABASE}`
    const client = new Client({ connectionString })
    try {
        // Connect to the database
        await client.connect()
        const hashedPassword = await bcrypt.hash('Invim@rt2025!!', 10)

        //Copy table user
        for(let i of user){
            const userHCML = await models.User.findOne({
                where: { email: i.email },
            })
            if(!userHCML){
                const query = `INSERT INTO "public"."users" (
                    "user_code", "username", "name", "password", "email", "phone",
                    "user_image", "status", "created_by", "updated_by","created_at", "updated_at",
                    "supervisor", "position_id", "vendor_number", "departement_id"
                ) VALUES ($1, $2, $3, $4, $5, '', NULL, 1, 'cron', 'cron', NOW(), NOW(), $6, $7, NULL, NULL)`
               const res = await client.query(query, [i.id, i.email, i.name, hashedPassword, i.email, i.vendorId, i.positionId])
            }
        }
        return true
    } catch (err) {
        return err.stack
    } finally {
        await client.end()
    }

    return true
}