const models = require("../../../models")
const moment = require('moment')
const sapSyncTaskService = require('../sapSyncTaskService')
const { sequelize } = require("../../../config/database")
const otherDB = require("../../../utils/otherDB")

exports.maintainWO = async (req, client) => {
    let IT_METHODS = []
    let IT_ORDHEADER = []
    let IT_ORDHEADER_UP = []
    let IT_ORDSRULES = []
    let IT_ORDSRULES_UP = []
    let IT_ORDOPERATION = []
    let IT_ORDOPERATION_UP = []
    let IT_ORDCOMPONENT = []
    let IT_ORDCOMPONENT_UP = []

    const order = await models.Order.findOne({
        where:{
            order_code: req.params.key
        },
        include: [
            {
                model: models.OrderOperation,
                as: "order_operations"
            },
            {
                model: models.OrderComponent,
                as: "order_components",
                include: {
                    model: models.EuMaterial,
                    as: "eu_materials",
                    where: {
                        source_type: 'sap'
                    }
                },
            },
            {
                model: models.OrderSettlementRule,
                as: "order_settlement_rules"
            }
        ],
        order: [
            [{ model: models.OrderComponent, as: "order_components" }, 'id', 'ASC'],
            [{ model: models.OrderSettlementRule, as: "order_settlement_rules" }, 'distribution_sequence', 'ASC'],
        ]
    })

    let orderNumber = (order.order_number) ? order.order_number.toString().padStart(12, "0") : '%00000000001';

    // ===== HEADER ===== //
    IT_METHODS.push({
        'REFNUMBER': "000001",
        'OBJECTTYPE': 'HEADER',
        'METHOD': order.del_indicator === null ? "CREATE" : (order.del_indicator === "updated" || order.del_indicator === "sap") ? "CHANGE" : order.del_indicator === "deleted" ? "DELETE" : "",
        'OBJECTKEY': orderNumber,
    })

    const getSupervisor = await otherDB.getOtherDB(`SELECT * FROM public.person WHERE "id"=$1`, process.env.DB_PMD, [order.ordered_for])

    const approver = []
    for(let j of getSupervisor[0].supervisor){
        const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.person WHERE "positionId"=$1`, process.env.DB_PMD, [j])
        approver.push(getUserfromPostitionPMD[0].name)
    }

    IT_ORDHEADER.push({
        'ORDERID': orderNumber,
        'ORDER_TYPE': order.order_type,
        'PRIORITY': order.priority,
        'FUNCT_LOC': (order.func_loc) ? order.func_loc : '',
        'EQUIPMENT': (order.equipment) ? order.equipment.toString().padStart(18, '0') : '',
        'SHORT_TEXT': 'INV ' + order.description,
        'PLANGROUP': order.plngrp_plant,
        'MN_WK_CTR': order.main_work_center,
        'PMACTTYPE': order.pm_activity_type,
        'START_DATE': moment(order.basic_start_date).format('YMMDD'),
        'FINISH_DATE': moment(order.basic_finish_date).format('YMMDD'),
        'PLANPLANT': 'PMDR',
        'PLANT': 'PMDR',
        'ZZAPPROVER': approver[0],
        'ZZAPPROVERC': (approver[1]) ? approver[1] : '',
        'ZZDEPARTMENT': ''
    })

    // ===== OPERATIONS ===== //
    let operationSeq = 1;
    for(let i in order.order_operations){
        IT_METHODS.push({
            'REFNUMBER': `${operationSeq.toString().padStart(6, "0")}`,
            'OBJECTTYPE': 'OPERATION',
            'METHOD': order.order_operations[i].del_indicator === null ? "CREATE" : (order.order_operations[i].del_indicator === "updated" || order.order_operations[i].del_indicator === "sap") ? "CHANGE" : order.order_operations[i].del_indicator === "deleted" ? "DELETE" : "",
            'OBJECTKEY': `${orderNumber}${order.order_operations[i].activity_number}`,
        })

        IT_ORDOPERATION[i] = {
            'ACTIVITY': order.order_operations[i].activity_number,
            // 'WORK_CNTR': order.order_operations[i].work_center,
            'UNLOAD_PT': order.unloading_point,
            'GR_RCPT': order.shipment_destination,
            'CONTROL_KEY': 'PM01',
            'DESCRIPTION': `OPERATION ${operationSeq}`,
        }
        operationSeq++
    }

    // ===== COMPONENTS ===== //
    let componentSeq = 1;
    for(let i in order.order_components){
        // Yang bisa masuk ke SAP adalah material PD yg depannya 8000
        if (order.order_components[i].material_number.toString().startsWith("8")) {
            IT_METHODS.push({
                'REFNUMBER': `${componentSeq.toString().padStart(6, "0")}`,
                'OBJECTTYPE': 'COMPONENT',
                'METHOD': order.order_components[i].del_indicator === null ? "CREATE" : (order.order_components[i].del_indicator === "updated" || order.order_components[i].del_indicator === "sap") ? "CHANGE" : order.order_components[i].del_indicator === "deleted" ? "DELETE" : "",
                // 'OBJECTKEY': `${orderNumber}${order.order_components[i].activity_number}`,
                'OBJECTKEY': `${orderNumber}0010`,
            })

            IT_ORDCOMPONENT.push({
                'RESERV_NO': (order.order_components[i].reservation_number) ? order.order_components[i].reservation_number : '',
                'RES_ITEM': order.order_components[i].reservation_item,
                // 'ACTIVITY': order.order_components[i].activity_number,
                'ACTIVITY': '0010',
                'ITEM_CAT': order.item_category,
                'UNLOAD_PT': order.unloading_point,
                'MATERIAL': order.order_components[i].material_number.toString().padStart(18, "0"),
                'GR_RCPT': order.shipment_destination,
                'REQUIREMENT_QUANTITY': order.order_components[i].quantity,
                'PLANT': 'PMDR',
                'STGE_LOC': order.order_components[i].location.slice(-4),
                'BATCH': (order.order_components[i].valuation_type) ? order.order_components[i].valuation_type : '',
            })

            // if (order.order_number !== null && order.order_number !== '') {
                IT_ORDCOMPONENT_UP.push({
                    'RESERV_NO': (order.order_components[i].reservation_number) ? order.order_components[i].reservation_number : '',
                    'RES_ITEM': (order.order_components[i].reservation_item) ? order.order_components[i].reservation_item : '',
                    'ITEM_CAT': 'X',
                    'UNLOAD_PT': 'X',
                    'MATERIAL': 'X',
                    'GR_RCPT': 'X',
                    'REQUIREMENT_QUANTITY': 'X',
                    'PLANT': 'X',
                })
            // }

            componentSeq++
        }
    }

    console.log("AAAAA")

    // ===== SETTLEMENT RULES ===== //
    let settlementSeq = 1;
    for(let i in order.order_settlement_rules){
        IT_METHODS.push({
            'REFNUMBER': `${settlementSeq.toString().padStart(6, "0")}`,
            'OBJECTTYPE': 'SRULE',
            'METHOD': order.order_settlement_rules[i].del_indicator === null ? "CREATE" : (order.order_settlement_rules[i].del_indicator === "updated" || order.order_settlement_rules[i].del_indicator === "sap") ? "CHANGE" : order.order_settlement_rules[i].del_indicator === "deleted" ? "DELETE" : "",
            'OBJECTKEY': orderNumber,
        })

        IT_ORDSRULES[i] = {
            'OBJECT_NO': (order.order_settlement_rules[i].object_number) ? order.order_settlement_rules[i].object_number : '',
            'DIST_RULE_GROUP': '000',
            'DIST_RULE_SEQ_NUMBER': order.order_settlement_rules[i].distribution_sequence,
            'SETTL_TYPE': (order.order_number && order.order_settlement_rules[i].settlement_type == 'FUL') ? 'GES' : order.order_settlement_rules[i].settlement_type,
            'PERCENTAGE': order.order_settlement_rules[i].percentage,
            'COSTCENTER': (order.order_settlement_rules[i].category == 'CTR') ? order.order_settlement_rules[i].settlement_receiver : '',
            'WBS_ELEMENT': (order.order_settlement_rules[i].category == 'WBS') ? order.order_settlement_rules[i].settlement_receiver : '',
            'GL_ACCOUNT': (order.order_settlement_rules[i].category == 'G/L') ? order.order_settlement_rules[i].settlement_receiver : '',
        }
        settlementSeq++
    }

    console.log("BBBBB")

    IT_METHODS.push({
        'REFNUMBER': '000001',
        'OBJECTTYPE': '',
        'METHOD': 'SAVE',
        'OBJECTKEY': '',
    })

    // PARAMETER BELOW FOR CHANGE
    if(order.order_number !== null && order.order_number !== ''){
        IT_ORDHEADER_UP.push({
            'PRIORITY': 'X',
            'FUNCT_LOC': '',
            'EQUIPMENT': '',
            'SHORT_TEXT': 'X',
            'PLANGROUP': 'X',
            'MN_WK_CTR': 'X',
            'PMACTTYPE': 'X',
            'START_DATE': 'X',
            'FINISH_DATE': 'X',
            'PLANPLANT': 'X',
            'PLANT': 'X',
        })

        IT_ORDOPERATION_UP.push({
            'ACTIVITY': 'X',
            'WORK_CNTR': 'X',
            'UNLOAD_PT': 'X',
            'GR_RCPT': 'X',
            'CONTROL_KEY': 'X',
            'DESCRIPTION': 'X',
        })

        IT_ORDSRULES_UP.push({
            'SETTL_TYPE': 'X',
            'PERCENTAGE': 'X',
            'COSTCENTER': 'X',
            'WBS_ELEMENT': 'X',
            'GL_ACCOUNT': 'X'
        })
    }

    console.log("CCCC")

    const rfcParams = {
        IT_METHODS, 
        IT_ORDHEADER,
        IT_ORDHEADER_UP,
        IT_ORDOPERATION,
        IT_ORDOPERATION_UP,
        IT_ORDCOMPONENT,
        IT_ORDCOMPONENT_UP,
        IT_ORDSRULES,
        IT_ORDSRULES_UP
    }

    const result = await client.call('ZA01_ALM_ORDER_MAINTAIN', rfcParams);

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
        // Kembalikan ke step approval head
        await models.TWorkflow.update(
            {
                next_step: order.unloading_point == 'sampang' ? 'WF722-S697' : 'WF722-S697T',
                status: '',
            },
            {
                where: {
                    key: order.order_code
                },
                returning: true,
                individualHooks: true,
                req,
                models,
            }
        )
        
        throw new Error("SAP Integration Error: " + errMessage.join(", "))
    } else { // Kalau tidak ada error, maka order dari SAP akan di duplicate ke database
        await new Promise(resolve => setTimeout(resolve, 1000)); // Delay 3 detik karena terkadang WO belum ter create tapi sudah ke get
        await duplicate(req, req.params.key, result['ET_NUMBERS'][0]['AUFNR_NEW'], client);
    }
}

async function duplicate(req, orderCode, orderNumber, client) {
    const rfcParams = {
        IR_AUFNR_RANGE: [{
            SIGN: "I",
            OPTION: "EQ",
            LOW: orderNumber, // with leading zero, ex: 000007022655
        }]
    }
    const orderDetails = await client.call('ZA01_ALM_ORDER_GET_DETAIL', rfcParams);

    console.log("DUPLICATEEEE", orderDetails)

    const transaction = await sequelize.transaction()
    try {
        // Update orders
        for(const od of orderDetails.ET_ORDHEADER) {
            await models.Order.update(
                {
                    order_number: od.ORDERID_EXT,
                    del_indicator: 'sap',
                },
                {
                    where: { 
                        order_code: orderCode,
                    },
                    returning: true,
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )
        }

        // Update order components
        for(const od of orderDetails.ET_ORDCOMPONENT) {
            await models.OrderComponent.update(
                {
                    // order_component_code: `${od.ORDERID_EXT}-${od.RES_ITEM}`,
                    reservation_number: od.RESERV_NO,
                    reservation_item: od.RES_ITEM,
                    del_indicator: 'sap',
                },
                {
                    where: { 
                        order_code: orderCode,
                        // wherenya ke location bukan ke Res Item, karena di FE & BE sudah di lock ketika checkout item dengan material, plant, location tidak bisa sama persis. Sehingga tidak akan ada duplikasi key
                        location: `${od.MATERIAL_EXT}-${od.PLANT}-${od.STGE_LOC}`
                    },
                    returning: true,
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )
        }

        // Update settlement rules
        for(const od of orderDetails.ET_ORDSRULES) {
            await models.OrderSettlementRule.update(
                {
                    // settlement_rule: `${od.ORDERID_EXT}-${od.OBJECT_NO}-${od.DIST_RULE_GROUP}-${od.DIST_RULE_SEQ_NUMBER}`,
                    object_number: od.OBJECT_NO,
                    del_indicator: 'sap',
                },
                {
                    where: { 
                        order_code: orderCode,
                        distribution_rule_group: od.DIST_RULE_GROUP,
                        distribution_sequence: od.DIST_RULE_SEQ_NUMBER,
                    },
                    returning: true,
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )
        }

        // Update operations
        for(const od of orderDetails.ET_ORDOPERATION) {
            await models.OrderOperation.update(
                {
                    // order_operation: `${od.ORDERID_EXT}-${od.ACTIVITY}`,
                    del_indicator: 'sap',
                },
                {
                    where: { 
                        order_code: orderCode,
                        activity_number: od.ACTIVITY,
                    },
                    returning: true,
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )
        }

        await transaction.commit()

        return "Success"
    } catch (error) {
        await transaction.rollback()
        throw new Error("Failed to duplicate order: " + error.message)
    }
}