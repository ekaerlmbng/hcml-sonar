const { sequelize } = require("../../config/database")
const models = require("../../models")
const { Op } = require("sequelize")
const pagination = require("../../utils/pagination")

exports.create = async (req) => {
    const { sap_sync_task, type, message } = req.body

    const user = req.user

    const transaction = await sequelize.transaction()

    try {
        const sapSyncTask = await models.SapSyncLog.create(
            {
                sap_sync_task,
                type,
                message,
            },
            {
                transaction,
                req,
                models,
            }
        )

        await transaction.commit()
        return sapSyncTask
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.list = async (sap_sync_task_id) => {
    const sapSyncLog = await models.SapSyncLog.findAll({
        where: {
            sap_sync_task: sap_sync_task_id,
        },
        order: [["created_at", "ASC"]],
    })

    if (!sapSyncLog) {
        const err = new Error("Sap Sync Log not found");
        err.statusCode = 404;
        throw err;
    }
    return sapSyncLog
}

exports.listBySapSyncTask = async (req) => {
    sap_sync_task_id = req.params.id
    const { search } = req.query
    const whereClause = {}

    whereClause.sap_sync_task = sap_sync_task_id

    if (search) {
        whereClause.message = { [Op.iLike]: `%${search}%` }
    }

    const query = {
        where: whereClause,
        order: [["created_at", "DESC"]],
    }
    const data = await pagination(models.SapSyncLog, query, req)

    return data
}
