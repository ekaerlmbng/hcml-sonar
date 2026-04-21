const models = require("../../../models")
const moment = require('moment')
const sapSyncTaskService = require('../sapSyncTaskService')

exports.closeWO = async (req, client) => {
    const order = await models.Order.findOne({
        where:{
            order_code: req.params.key
        },
    })

    const orderNumber = order.order_number.toString().padStart(12, "0")

    let IT_METHODS = [
        {
            'REFNUMBER': '000001',
            'OBJECTTYPE': 'HEADER',
            'METHOD': 'TECHNICALCOMPLETE',
            'OBJECTKEY': orderNumber,
        },
        {
            'REFNUMBER': '000001',
            'OBJECTTYPE': '',
            'METHOD': 'SAVE',
            'OBJECTKEY': '',
        }
    ]

    let IT_ORDHEADER = [{
        'ORDERID': orderNumber
    }]

    const rfcParams = {
        IT_METHODS, 
        IT_ORDHEADER,
    }

    const result = await client.call('ZA01_ALM_ORDER_MAINTAIN', rfcParams);

    let err = 0;
    for(let i of result['ET_RETURN']){
        if (i['TYPE'] == 'E') {
            sapSyncTaskService.addError("Close WO failed: " + i['MESSAGE']);
            err++
        }
    }

    if (err > 0) {
        const err = new Error("Sap Sync failed");
        err.statusCode = 502;
        throw err;
    }
}