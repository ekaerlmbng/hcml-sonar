const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.createSapSyncParam = async (req) => {
    const {
        sap_sync_param,
        param_type,
        data_type,
        source_type,
        source,
        source_key,
        sap_ref,
        sap_key,
    } = req.body
    const sap_sync = req.params.sap_sync

    const existSapSyncParam = await models.SapSyncParam.findOne({
        where: { sap_sync_param },
    })
    if (existSapSyncParam) {
        const err = new Error("Sap Sync Param already exist");
        err.statusCode = 409;
        throw err;
    }

    const sapSync = await models.SapSync.findOne({
        where: { sap_sync },
    })
    if (!sapSync) {
        const err = new Error("Sap Sync Param not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()

    try {
        const sapSyncParam = await models.SapSyncParam.create(
            {
                sap_sync_param,
                sap_sync: sapSync.sap_sync,
                param_type,
                data_type,
                source_type: source_type ?? null,
                source: source ?? null,
                source_key: source_key ?? null,
                sap_ref,
                sap_key,
            },
            {
                transaction,
                req,
                models,
            }
        )

        await transaction.commit()

        return sapSyncParam
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.listSapSyncParam = async (req) => {
    const sap_sync = req.params.sap_sync

    const sapSync = await models.SapSync.findOne({
        where: {
            sap_sync: sap_sync,
        },
    })

    if (!sapSync) {
        const err = new Error("Sap Sync not found");
        err.statusCode = 404;
        throw err;
    }

    const query = {
        where: {
            sap_sync: sapSync.sap_sync,
        },
    }

    const data = await pagination(models.SapSyncParam, query, req)

    return data
}

exports.getSapSyncParam = async (sap_sync, type = null) => {
    const where = {}
    if(type){
        where.param_type = type
    }
    where.sap_sync = sap_sync

    const sapSyncParam = await models.SapSyncParam.findAll({
        where: where,
        order: [['sap_sync_param', 'ASC']],
    })

    if (sapSyncParam) {
        return sapSyncParam
    } else {
        const err = new Error("Sap Sync Param not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.deleteSapSyncParam = async (req) => {
    const sapSyncParam = await models.SapSyncParam.findOne({
        where: {
            sap_sync_param: req.params.sap_sync_param,
            sap_sync: req.params.sap_sync,
        },
        include: [
            {
                model: models.SapSyncParamMapping,
                as: "sap_sync_param_mappings",
                attributes: ["id"],
            },
        ],
    })

    if (!sapSyncParam) {
        const err = new Error("Sap Sync Param not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        for (const sap_sync_param_mapping of sapSyncParam.sap_sync_param_mappings) {
            await models.SapSyncParamMapping.destroy({
                where: { id: sap_sync_param_mapping.id },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        const deleted = await models.SapSyncParam.destroy({
            where: { id: sapSyncParam.id },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        await transaction.commit()
        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.updateSapSyncParam = async (req) => {
    const {
        param_type,
        data_type,
        source_type,
        source,
        source_key,
        sap_ref,
        sap_key,
    } = req.body

    const sapSync = await models.SapSync.findOne({
        where: { sap_sync: req.params.sap_sync },
    })
    if (!sapSync) {
        const err = new Error(`Sap Sync not found`);
        err.statusCode = 404;
        throw err;
    }

    const sapSyncParam = await models.SapSyncParam.findOne({
        where: {
            sap_sync_param: req.params.sap_sync_param,
        },
    })

    if (!sapSyncParam) {
        const err = new Error(`Sap Sync Param not found`);
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()
    try {
        const [updated, [updatedSapSyncParam]] =
            await models.SapSyncParam.update(
                {
                    param_type,
                    data_type,
                    source_type: source_type ?? null,
                    source: source ?? null,
                    source_key: source_key ?? null,
                    sap_ref,
                    sap_key,
                },
                {
                    where: { id: sapSyncParam.id },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        await transaction.commit()

        return updatedSapSyncParam
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}
