const moment = require('moment')
const models = require("../../../models")
const sapSyncTaskService = require('../sapSyncTaskService')
const euLocationService = require('../../itemCatalog/euLocationService')
const transactionLogService = require("../../transactionLogService");
const closeWorkOrderService =  require("../scripts/closeWorkOrderService")

exports.goodIssued = async (req, client) => {
    let IS_GOODSMVT_HEADER = {
        'PSTNG_DATE': moment().format('YMMDD'),
        'DOC_DATE': moment().format('YMMDD'),
    };
    
    let IS_GOODSMVT_CODE = {'GM_CODE': '03'};

    const orders = await models.Order.findOne({
        where: {
            order_code: req.params.key,
        },
        include: [
            {
                model: models.OrderCargoManifest,
                as: "order_cargo_manifest"
            },
            {
                model: models.OrderComponent,
                as: "order_components",
                include: [
                    {
                        model: models.EuMaterial,
                        as: "eu_materials",
                        // where: {
                        //     source_type: 'sap'
                        // }
                    }
                ],
            },
        ],
    })

    let IT_GOODSMVT_ITEM = [];
    for(const c of orders.order_components) {
        if (c.eu_materials.source_type == 'sap') {
            IT_GOODSMVT_ITEM.push({
                'MATERIAL': c.material_number.toString().padStart(18, "0"),
                'PLANT': 'PMDR',
                'STGE_LOC': c.location.slice(-4),
                'MOVE_TYPE': c.material_number.toString().startsWith("6") ? '201' : '261',
                'ENTRY_QNT': c.quantity,
                'ENTRY_UOM': c.eu_materials.uom_sap,
                'COSTCENTER': c.material_number.toString().startsWith("6") ? 'G57201441' : '',
                'FUNC_AREA_LONG': c.material_number.toString().startsWith("6") ? 'HCMLSCML00020' : '',
                'ORDERID': orders.order_number.toString().padStart(12, "0"),
                'BATCH': (c.valuation_type) ? c.valuation_type : '',
            })
        }
    }

    const rfcParams = {
        IS_GOODSMVT_HEADER,
        IS_GOODSMVT_CODE,
        IT_GOODSMVT_ITEM
    }

    const result = await client.call('ZA01_GOODSMVT_CREATE', rfcParams);

    console.log("GOOD ISSUED", result)

    let err = 0;
    let errMessage = [];
    for(let i of result['ET_RETURN']){
        if (i['TYPE'] == 'E') {
            errMessage.push(i['MESSAGE'])
            sapSyncTaskService.addError("Maintain WO failed: " + i['MESSAGE']);
            err++
        }
    }

    if (err > 0) { // Jika ada error
        // Kembalikan ke step approval suptent
        await models.TWorkflow.update(
            {
                next_step: orders.unloading_point == 'sampang' ? 'WF722-S230' : 'WF722-S230T',
                status: '',
            },
            {
                where: {
                    key: orders.order_code
                },
                returning: true,
                individualHooks: true,
                req,
                models,
            }
        )
        
        throw new Error("SAP Integration Error: " + errMessage.join(", "))
    } else {
        // Close Order (TECO)
        await closeWorkOrderService.closeWO(req, client)

        for(const c of orders.order_components) {
            // Reduce Stock
            req.body = {
                eu_location_code: c.material_number + '-' + 'PMDR-' + c.location.slice(-4),
                soh_pending: c.quantity
            }
            await euLocationService.reducePendingStock(req)

            // Insert into transaction log for history material
            const euLocation = await models.EuLocation.findOne({
                where: {eu_location_code: req.body.eu_location_code}
            })

            const jsonData = {
                issued_qty: c.quantity,
                soh: euLocation.soh,
                cargo_manifest: orders.order_cargo_manifest.cargo_manifest,
                plant_location: c.location.slice(-9),
                category: 'Inventory'
            }

            req.body = {
                log_code: 'HM',
                log_type: 'material_movement',
                log_key: c.material_number,
                message: `The material has been successfully issued from the warehouse under Order Code: #${c.order_code}.`,
                note: '',
                result: 'issued',
                data: JSON.stringify(jsonData)
            }
            await transactionLogService.create(req)
        }
    }
}