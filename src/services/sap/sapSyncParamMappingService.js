const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.createSapSyncParamMapping = async (req) => {
    const { data_type, source_column, sap_column } = req.body
    const sap_sync = req.params.sap_sync
    const sap_sync_param = req.params.sap_sync_param

    const sapSync = await models.SapSync.findOne({
        where: { sap_sync },
    })
    if (!sapSync) {
        const err = new Error("Sap Sync not found");
        err.statusCode = 404;
        throw err;
    }

    const sapSyncParam = await models.SapSyncParam.findOne({
        where: { sap_sync_param },
    })
    if (!sapSyncParam) {
        const err = new Error("Sap Sync Param not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        const sapSyncParamMapping = await models.SapSyncParamMapping.create(
            {
                sap_sync_param,
                data_type,
                source_column,
                sap_column,
            },
            {
                transaction,
                req,
                models,
            }
        )

        await transaction.commit()

        return sapSyncParamMapping
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.listSapSyncParamMapping = async (req) => {
    const sap_sync_param = req.params.sap_sync_param

    const sapSyncParam = await models.SapSyncParam.findOne({
        where: {
            sap_sync_param,
        },
    })

    if (!sapSyncParam) {
        const err = new Error("Sap Sync Param not found");
        err.statusCode = 404;
        throw err;
    }

    const query = {
        where: {
            sap_sync_param: sapSyncParam.sap_sync_param,
        },
    }

    const data = await pagination(models.SapSyncParamMapping, query, req)

    return data
}

exports.getSapSyncParamMapping = async (sap_sync, sap_sync_param, id) => {
    const sapSyncParam = await models.SapSyncParam.findOne({
        where: {
            sap_sync_param: sap_sync_param,
            sap_sync,
        },
    })

    if (!sapSyncParam) {
        const err = new Error("Sap Sync Param not found");
        err.statusCode = 404;
        throw err;
    }

    const sapSyncParamMapping = await models.SapSyncParamMapping.findOne({
        where: { sap_sync_param: sapSyncParam.sap_sync_param, id },
    })

    if (sapSyncParamMapping) {
        return sapSyncParamMapping
    } else {
        const err = new Error("Sap Sync Param Mapping not found");
        err.statusCode = 404;
        throw err;
    }
}
exports.deleteSapSyncParamMapping = async (req) => {
    const sapSyncParamMapping = await models.SapSyncParamMapping.findOne({
        where: {
            sap_sync_param: req.params.sap_sync_param,
            id: req.params.id,
        },
    })

    if (!sapSyncParamMapping) {
        const err = new Error("Sap Sync Param Mapping not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        const deleted = await models.SapSyncParamMapping.destroy({
            where: { id: sapSyncParamMapping.id },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            const err = new Error("sap sync param mapping not found or already deleted");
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

exports.updateSapSyncParamMapping = async (req) => {
    const { data_type, source_column, sap_column } = req.body
    const sap_sync = req.params.sap_sync
    const sap_sync_param = req.params.sap_sync_param

    const sapSyncParamMapping = await models.SapSyncParamMapping.findOne({
        where: {
            id: req.params.id,
        },
    })

    if (!sapSyncParamMapping) {
        const err = new Error("sap sync param mapping not found");
        err.statusCode = 404;
        throw err;
    }

    const sapSync = await models.SapSync.findOne({
        where: { sap_sync },
    })
    if (!sapSync) {
        const err = new Error("sap sync not found");
        err.statusCode = 404;
        throw err;
    }

    const sapSyncParam = await models.SapSyncParam.findOne({
        where: { sap_sync_param },
    })
    if (!sapSyncParam) {
        const err = new Error("sap sync param not found");
        err.statusCode = 404;
        throw err;
    }

    const tableObject = await models.TableObject.findOne({
        where: { table_object_code: source_column },
    })
    if (!tableObject) {
        const err = new Error("Source column not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        const [updated, [updatedSapSyncParamMapping]] =
            await models.SapSyncParamMapping.update(
                {
                    data_type,
                    source_column,
                    sap_column,
                },
                {
                    where: { id: sapSyncParamMapping.id },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        await transaction.commit()

        return updatedSapSyncParamMapping
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
