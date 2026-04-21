const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
// const rfc = require("node-rfc")

exports.createSapConnection = async (req) => {
    const {
        connection_code,
        description,
        ashost,
        sysnr,
        client,
        username,
        password,
        saprouter,
        default: defaultVal,
    } = req.body
    const user = req.user

    const existConnectionCode = await models.SapConnection.findOne({
        where: { connection_code },
    })
    if (existConnectionCode) {
        const err = new Error("Connection Code already exist");
        err.statusCode = 409;
        throw err;
    }

    const transaction = await sequelize.transaction()

    try {
        if (defaultVal != null) {
            await models.SapConnection.update(
                {
                    default: null,
                    updated_by: user.user_code,
                },
                {
                    where: {},
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )
        }
        const sapConnection = await models.SapConnection.create(
            {
                connection_code,
                description,
                ashost,
                sysnr,
                client,
                username,
                password,
                saprouter: saprouter ?? null,
                default: defaultVal ?? null,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            {
                transaction,
                req,
                models,
            }
        )

        await transaction.commit()
        return sapConnection
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.listSapConnection = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { connection_code: { [Op.iLike]: `%${search}%` } },
            { description: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.SapConnection, query, req)

    return data
}

exports.getSapConnection = async (type = 'RESTFUL-HCML-DEV') => {
    const sapConnection = await models.SapConnection.findOne({
        where: {
            connection_code: type,
            default: 1,
        },
    })

    if (sapConnection) {
        return sapConnection
    } else {
        const err = new Error("sap connection not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.deleteSapConnection = async (req) => {
    const sapConnection = await models.SapConnection.findOne({
        where: {
            connection_code: req.params.code,
        },
    })

    if (!sapConnection) {
        const err = new Error("sap connection not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        const deleted = await models.SapConnection.destroy({
            where: { id: sapConnection.id },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            const err = new Error("sap connection not found or already deleted");
            err.statusCode = 404;
            throw err;
        }

        await transaction.commit()
        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.updateSapConnection = async (req) => {
    const {
        connection_code,
        description,
        ashost,
        sysnr,
        client,
        username,
        password,
        saprouter,
    } = req.body
    const user = req.user

    const sapConnection = await models.SapConnection.findOne({
        where: {
            connection_code: req.params.code,
        },
    })

    if (!sapConnection) {
        const err = new Error("sap connection not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        const [updated, [updatedSapConnection]] =
            await models.SapConnection.update(
                {
                    connection_code,
                    description,
                    ashost,
                    sysnr,
                    client,
                    username,
                    password,
                    saprouter: saprouter ?? null,
                    updated_by: user.user_code,
                },
                {
                    where: { id: sapConnection.id },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        await transaction.commit()

        return updatedSapConnection
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.updateDefaultSapConnection = async (req) => {
    const { default: defaultVal } = req.body
    const user = req.user

    const sapConnection = await models.SapConnection.findOne({
        where: {
            connection_code: req.params.code,
        },
    })

    if (!sapConnection) {
        const err = new Error("sap connection not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        const [updated, [updatedSapConnection]] =
            await models.SapConnection.update(
                {
                    default: defaultVal ?? null,
                    updated_by: user.user_code,
                },
                {
                    where: { id: sapConnection.id },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        if (defaultVal != null) {
            await models.SapConnection.update(
                {
                    default: null,
                    updated_by: user.user_code,
                },
                {
                    where: { id: { [Op.ne]: sapConnection.id } },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )
        }

        await transaction.commit()

        return updatedSapConnection
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.testConnection = async (req) => {
    // const client = new rfc.Client(sapConfig)
    // try {
    //     await client.open()
    //     const result = await client.call("STFC_CONNECTION", {
    //         REQUTEXT: "Hello SAP!",
    //     })
    //     await client.close()
    //     return result
    // } catch (error) {
    //     return { error: error.message }
    // }
}
