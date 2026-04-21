const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const moment = require('moment')
const { sequelize } = require("../../config/database")
const sapSyncLogService = require("../../services/sap/sapSyncLogService")
const sapIntegrationService = require("../../services/sap/sapIntegrationService")

exports.list = async (req) => {
    const { connection_code, sap_sync, key, requested_by } = req.query

    const whereClause = {}

    if (connection_code) {
        whereClause.connection_code = {[Op.iLike]:`${connection_code}`}
    }

    if (sap_sync) {
        whereClause.sap_sync = {[Op.iLike]:`${sap_sync}`}
    }

    if (key) {
        whereClause.key = {[Op.iLike]:`${key}`}
    }

    if (requested_by) {
        whereClause.requested_by = {[Op.iLike]:`${requested_by}`}
    }

    const query = {
        where: whereClause,
        order:[['requested_at', 'DESC']],
    }

    const data = await pagination(models.SapSyncTask, query, req)
    return data
}

exports.synchron = async(req, authSapData) => {
    try {
        const sapSync = await models.SapSync.findOne({where: {sap_sync: req.params.sap_sync}})

        if(!sapSync) {
            const err = new Error("Sap Sync not found");
            err.statusCode = 409;
            throw err;
        }

        let connection = {}
        let method = ''
        if(sapSync.function_type.startsWith("csv")){
            connection = await models.SapConnection.findOne({
                where: {
                    default: 1,
                    connection_code: {
                        [Op.like]: "FTP%"
                    }
                }
            });
            method = "csv"
        } else if (sapSync.function_type.startsWith("restful")){
            connection = await models.SapConnection.findOne({
                where: {
                    default: 1,
                    connection_code: {
                        [Op.like]: "RESTFUL%"
                    }
                }
            });
            method = "restful"
        } else {
            connection = await models.SapConnection.findOne({
                where: {
                    default: 1,
                    connection_code: {
                        [Op.like]: "RFC%"
                    }
                }
            });
            method = "rfc"
        }

        req.body = {
            sap_sync: req.params.sap_sync,
            connection_code: connection.connection_code,
            key: req.params.key,
            status: 0,
        }
        const sapSyncTask = await create(req)


        req.body = {
            sap_sync_task:sapSyncTask.id,
            type:'requested',
            message:'Sync Requested',
        }
        await sapSyncLogService.create(req)
        if(req.query.force == 1){
            req.params.sap_sync_task_id = sapSyncTask.id
            req.body.method = method
            await resynchron(req, authSapData)
        }

        return "Sync executed Successfully";
    } catch (error) {
        throw error
    }
}

async function create(req) {
    const {
        sap_sync,
        connection_code,
        key,
    } = req.body

    const user = req.user

    if(sap_sync === 'ZA01_ALM_ORDER_MAINTAIN' || sap_sync === 'ZA01_GOODSMVT_CREATE'){
        const sapSyncTask = await models.SapSyncTask.findOne(
            {
                where: {
                    sap_sync: sap_sync,
                    key: key,
                }
            }
        )

        if(sapSyncTask){
            return sapSyncTask
        }
    }

    const transaction = await sequelize.transaction()

    try {
        const sapSyncTask = await models.SapSyncTask.create(
            {
                sap_sync,
                connection_code,
                key,
                status:0,
                requested_by: user.user_code,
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

async function update(id, fieldsToUpdate) {
    const updateFields = {};

    if (fieldsToUpdate.executedAt) {
        updateFields.executed_at = moment().format('YYYY-MM-DD HH:mm:ss');
    }
    if (fieldsToUpdate.doneAt) {
        updateFields.done_at = moment().format('YYYY-MM-DD HH:mm:ss');
    }
    if (fieldsToUpdate.status) {
        updateFields.status = fieldsToUpdate.status;
    }

    await models.SapSyncTask.update(updateFields, {
        where: { id: id },
    });
}

async function resynchron(req, authSapData) {
    let sapSyncTask = {}
    const method = req.body.method
    if(req.params.sap_sync_task_id){
        sapSyncTask = await models.SapSyncTask.findOne({
            where: {
                id:req.params.sap_sync_task_id
            }
        })
    } else {
        sapSyncTask = await models.SapSyncTask.findOne({
            where: {
                status: 0
            },
            order:[
                ['id', 'ASC']
            ]
        })
    }

    await update(sapSyncTask.id, {executedAt: true})

    try {
        req.body = {
            sap_sync_task: sapSyncTask.id,
            type: 'executed',
            message: 'Start Execute'
        }
        await sapSyncLogService.create(req)

        req.params.sap_sync = sapSyncTask.sap_sync

        if(method === 'restful'){
            await sapIntegrationService.executeRestful(req, authSapData, sapSyncTask)
        } else if (method === 'csv') {
            await sapIntegrationService.executeCSV(req, authSapData)
        } else {
            await sapIntegrationService.execute(req, authSapData)
        }

        await update(sapSyncTask.id, {doneAt: true, status: 1})

        req.body = {
            sap_sync_task: sapSyncTask.id,
            type: 'success',
            message: 'Sync executed Successfully'
        }
        await sapSyncLogService.create(req)

        return true
    } catch (error) {
        await update(sapSyncTask.id, {doneAt: true, status: -1})
        req.body = {
            sap_sync_task: sapSyncTask.id,
            type: 'failed',
            message: error.message
        }
        await sapSyncLogService.create(req)
        if (errors.length > 0) {
            errors.forEach(async (v) => {
                req.body = {
                    sap_sync_task: sapSyncTask.id,
                    type: 'failed',
                    message: v
                }
                await sapSyncLogService.create(req)
            })
            errors = []
        }

        throw new Error(error.message)
    }
}

let errors = [];
async function addError(message) {
    errors.push(message)
}

exports.create = create
exports.update = update
exports.resynchron = resynchron
exports.addError = addError
