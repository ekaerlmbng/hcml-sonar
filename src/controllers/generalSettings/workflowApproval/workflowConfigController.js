const workflowConfigService = require("../../../services/generalSettings/workflowApproval/workflowConfigService")
const validate = require("../../../middlewares/validationMiddleware")
const { success, fail } = require("../../../utils/response")

exports.start = async (req, res, next) => {
    try {
        const key = req.body.key
        const result = await workflowConfigService.start(req, key)
        let actionType
        if(key.startsWith('EXP')){
            actionType = 'Expediting'
        } else if(key.startsWith("MCR")){
            actionType = 'MCR'
        } else {
            actionType = 'Order'
        }
        success(res, 200, `${actionType} started successfully`, result)
    } catch (error) {
        next(error)
    }
}

exports.approve = async (req, res, next) => {
    try {
        const key = req.body.key
        const type = req.query.type || 'approved'
        const result = await workflowConfigService.approve(req, key)
        let actionType
        if(key.startsWith('EXP')){
            actionType = 'Expediting'
        } else if(key.startsWith("MCR")){
            actionType = 'MCR'
        } else {
            actionType = 'Order'
        }

        success(res, 200, `${actionType} ${type} successfully`, result)
    } catch (error) {
        next(error)
    }
}

exports.send_back = async (req, res, next) => {
    try {
        const key = req.body.key
        const result = await workflowConfigService.send_back(req, key)
        let actionType
        if(key.startsWith('EXP')){
            actionType = 'Expediting'
        } else if(key.startsWith("MCR")){
            actionType = 'MCR'
        } else {
            actionType = 'Order'
        }
        success(res, 200, `${actionType} sent back successfully`, result)
    } catch (error) {
        next(error)
    }
}

exports.reject = async (req, res, next) => {
    try {
        const key = req.body.key
        const result = await workflowConfigService.reject(req, key)
        const actionType = key.startsWith('EXP') ? "Expediting" : "Order"
        success(res, 200, `${actionType} rejected successfully`, result)
    } catch (error) {
        next(error)
    }
}

exports.findApproval = async (req, res, next) => {
    try {
        const result = await workflowConfigService.findApproval(req, req.body.source)
        success(res, 200, "Expiration page has been checked successfully", result)
    } catch (error) {
        next(error)
    }
}

