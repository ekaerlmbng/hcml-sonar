const models = require('../models');
const {Op, where} = require("sequelize");
const pagination = require("../utils/pagination");
const {sequelize} = require("../config/database");
const xlsx = require('xlsx')

exports.view = async(req) => {
    const {
        log_code,
        log_type,
        log_key,
        message,
        note,
        result,
        executed_by,
        url,
        ip_address
    } = req.query

    const whereClause = {}

    if (log_code) {
        whereClause.log_code = { [Op.iLike]: `%${log_code}%` }
    }

    if (log_type) {
        whereClause.log_type = { [Op.iLike]: `%${log_type}%` }
    }

    if (log_key) {
        whereClause.log_key = { [Op.iLike]: `%${log_key}%` }
    }

    if (message) {
        whereClause.message = { [Op.iLike]: `%${message}%` }
    }

    if (note) {
        whereClause.note = { [Op.iLike]: `%${note}%` }
    }

    if (result) {
        whereClause.result = { [Op.iLike]: `%${result}%` }
    }

    if (executed_by) {
        whereClause.executed_by = { [Op.iLike]: `%${executed_by}%` }
    }

    if (url) {
        whereClause.url = { [Op.iLike]: `%${url}%` }
    }

    if (ip_address) {
        whereClause.ip_address = { [Op.iLike]: `%${ip_address}%` }
    }

    const query = {
        where: whereClause
    }

    const data = await pagination(models.TransactionLog, query, req)

    return data
}

exports.create = async (req) => {
    try{
        const protocol = req.headers['x-forwarded-proto'] || 'http';
        const host = req.headers.host;
        const url = req.originalUrl;
        const fullUrl = `${protocol}://${host}${url}`;

        const data = {
            log_code:req.body.log_code,
            log_type:req.body.log_type,
            log_key:req.body.log_key,
            message:req.body.message,
            note:req.body.note,
            result:req.body.result,
            executed_by:req.user.user_code,
            url:fullUrl,
            ip_address:req.ip,
            data:req.body.data,
            user_agent:req.get('User-Agent')
        }

        return await models.TransactionLog.create(data)
    } catch (error) {
        throw error
    }
}

exports.export = async(req, res) => {
    const transactionLog = await models.TransactionLog.findAll()
    const data = transactionLog.map(transaction => transaction.toJSON())

    const worksheet = xlsx.utils.json_to_sheet(data)
    const workbook = xlsx.utils.book_new()

    xlsx.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

    return xlsx.write(workbook, { bookType: 'xlsx', type: 'buffer' });
}

exports.woTracking = async(req) => {
    const {
        order_code,
        log_code,
        log_type
    } = req.query

    const whereClause = {}
    let orderBy = [["created_at", "ASC"]]

    whereClause.log_code = log_code
    whereClause.log_type = log_type
    whereClause.log_key = order_code

    if(log_code === 'HM' && log_type === 'material_movement') {
        whereClause.data = {[Op.not]:null}
        // orderBy = [["created_at", "DESC"]]
    }

    const data = await models.TransactionLog.findAll({
        where:whereClause,
        include:[
            {
                model:models.User,
                as:'users',
                attributes:['user_code', 'name', 'email']
            }
        ],
        order: orderBy,
        distinct:true,
    })

    if(log_code === 'HM' && log_type === 'material_movement'){
        return data.map((item, key) => {
            const dataColumn = JSON.parse(item.data)
            const dataColumnPrev = (key === 0) ? [] : JSON.parse(data[key-1].data)
            if((dataColumn.soh != dataColumnPrev.soh) || (dataColumn.plant_location != dataColumnPrev.plant_location)){
                let qty
                if (item.result === 'issued') {
                    qty = dataColumn.issued_qty
                } else if (item.result === 'update') {
                    qty = '-'
                } else {
                    qty = dataColumn.receipt_qty
                }

                return {
                    created_at:item.created_at,
                    result:item.result,
                    category:dataColumn.category,
                    qty:qty,
                    soh:dataColumn.soh,
                    message:item.message,
                    username:item.users.name,
                    location:dataColumn.plant_location
                }
            }
            return null
        }).filter(Boolean)
    } else if(log_code === 'WO' && log_type === 'approval_action'){
        let result = []
        for(let i in data){
            const totalResult = result.length
            if(i === '0'){
                result.push(data[i])
            } else {
                const approval = JSON.parse(data[i].data)
                const approvalPrev = JSON.parse(data[i-1].data)
                if(data[i].log_key === data[i-1].log_key && data[i].message === data[i-1].message && data[i].executed_by === data[i-1].executed_by && (approval.approval_level_code === approvalPrev.approval_level_code)){
                    result[totalResult-1]['role_name'] = approval.approval_level_name
                    result[totalResult-1] = data[i]
                } else {
                    data[i].role_name = approval.approval_level_name
                    result.push(data[i])
                }
            }
        }
        return result
    } else {
        return data
    }
}

exports.mcrTracking = async(req) => {
    const {
        mcr_code,
        log_code,
        log_type
    } = req.query

    const whereClause = {}
    let orderBy = [["created_at", "ASC"]]

    whereClause.log_code = log_code
    whereClause.log_type = log_type
    whereClause.log_key = mcr_code
    whereClause.data = {[Op.not]:null}

    const data = await models.TransactionLog.findAll({
        where:whereClause,
        include:[
            {
                model:models.User,
                as:'users',
                attributes:['user_code', 'name', 'email']
            }
        ],
        order: orderBy,
        distinct:true,
    })

    let result = []
    for(let i in data){
        const totalResult = result.length
        if(i === '0'){
            result.push(data[i])
        } else {
            const approval = JSON.parse(data[i].data)
            const approvalPrev = JSON.parse(data[i-1].data)
            if(data[i].log_key === data[i-1].log_key && data[i].message === data[i-1].message && data[i].executed_by === data[i-1].executed_by && (approval.approval_level_code === approvalPrev.approval_level_code)){
                result[totalResult-1]['role_name'] = approval.role
                result[totalResult-1] = data[i]
            } else {
                data[i].role_name = approval.role
                result.push(data[i])
            }
        }
    }

    return result
}
