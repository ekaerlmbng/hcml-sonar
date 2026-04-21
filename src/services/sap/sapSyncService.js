const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.createSapSync = async (req) => {
    const {
        sap_sync,
        sap_sync_name,
        function_type,
        function: functionVal,
    } = req.body
    const user = req.user

    const existSapSync = await models.SapSync.findOne({
        where: { sap_sync },
    })
    if (existSapSync) {
        const err = new Error("Sap Sync already exist");
        err.statusCode = 409;
        throw err;
    }

    const transaction = await sequelize.transaction()

    try {
        const sapSync = await models.SapSync.create(
            {
                sap_sync,
                sap_sync_name,
                function_type,
                function: functionVal,
                last_sync_by: user.user_code,
                last_sync_at: sequelize.literal("CURRENT_TIMESTAMP"),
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

        return sapSync
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.listSapSync = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { sap_sync: { [Op.iLike]: `%${search}%` } },
            { sap_sync_name: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.SapSync, query, req)

    return data
}

exports.getSapSync = async (sap_sync) => {
    const sapSync = await models.SapSync.findOne({
        where: {
            sap_sync: sap_sync,
        },
    })
    if (sapSync) {
        return sapSync
    } else {
        const err = new Error("Sap Sync Param not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.deleteSapSync = async (req) => {
    const sapSync = await models.SapSync.findOne({
        where: {
            sap_sync: req.params.sap_sync,
        },
        include: [
            {
                model: models.SapSyncParam,
                as: "sap_sync_params",
                attributes: ["id"],
                include: [
                    {
                        model: models.SapSyncParamMapping,
                        as: "sap_sync_param_mappings",
                        attributes: ["id"],
                    },
                ],
            },
        ],
    })

    if (!sapSync) {
        const err = new Error("Sap Sync not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        for (const sap_sync_param of sapSync.sap_sync_params) {
            for (const sap_sync_param_mapping of sap_sync_param.sap_sync_param_mappings) {
                await models.SapSyncParamMapping.destroy({
                    where: { id: sap_sync_param_mapping.id },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                })
            }

            await models.SapSyncParam.destroy({
                where: { id: sap_sync_param.id },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        const deleted = await models.SapSync.destroy({
            where: { id: sapSync.id },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            const err = new Error("Sap Sync not found or already deleted");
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

exports.updateSapSync = async (req) => {
    const { sap_sync_name, function_type, function: functionVal } = req.body
    const user = req.user

    const sapSync = await models.SapSync.findOne({
        where: {
            sap_sync: req.params.sap_sync,
        },
    })

    if (!sapSync) {
        const err = new Error("Sap Sync not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        const [updated, [updatedSapSync]] = await models.SapSync.update(
            {
                sap_sync_name,
                function_type,
                function: functionVal,
                last_sync_by: user.user_code,
                last_sync_at: sequelize.literal("CURRENT_TIMESTAMP"),
                updated_by: user.user_code,
            },
            {
                where: { id: sapSync.id },
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        await transaction.commit()

        return updatedSapSync
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
