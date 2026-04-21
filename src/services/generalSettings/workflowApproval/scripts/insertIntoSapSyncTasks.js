const sapSyncTask = require('../../../sap/sapSyncTaskService')

exports.maintainOrder = async (req, source, authSapData) => {
    req.params = {
        sap_sync: 'ZA01_ALM_ORDER_MAINTAIN',
        key: source[0].order_code,
    }

    req.query = {force: 1}

    const synchron = await sapSyncTask.synchron(req, authSapData)

    return synchron;
}

exports.goodIssued = async (req, source, authSapData) => {
    req.params = {
        sap_sync: 'ZA01_GOODSMVT_CREATE',
        key: source[0].order_code,
    }

    req.query = {force: 1}

    const synchron = await sapSyncTask.synchron(req, authSapData)

    return synchron;
}

exports.closeWo = async (req, source) => {
    req.params = {
        sap_sync: 'ZA01_ALM_ORDER_MAINTAIN_CLOSEWO',
        key: source[0].order_code,
    }

    req.query = {force: 1}

    const synchron = await sapSyncTask.synchron(req)

    return synchron;
}

exports.createMaterial = async (req, source, authSapData) => {
    req.params = {
        sap_sync: 'CREATE_MATERIAL',
        key: source[0].mcr_code,
    }

    req.query = {force: 1}
    req.body.method = "restful"
    return await sapSyncTask.synchron(req, authSapData)
}