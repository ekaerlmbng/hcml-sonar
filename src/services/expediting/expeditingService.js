const { Op, where } = require("sequelize")
const models = require("../../models")
const { sequelize } = require("../../config/database")
const moment = require("moment")
const pagination = require("../../utils/pagination")
const otherDB = require("../../utils/otherDB");
const {uploadBinary} = require("../../utils/webhookSharepoint");

exports.list = async (req) => {
    const user = req.user
    const {
        expediting_number,
        po_number,
        status,
        departure_date,
        arrival_date,
        list_for,
    } = req.query

    const whereClause = {}

    const whereClausePO = {}

    if (expediting_number) {
        whereClause.expediting_number = expediting_number
    }

    if (status) {
        whereClause.status = status
    }

    if (departure_date) {
        whereClause.departure_date = { [Op.eq]: departure_date }
    }

    if (arrival_date) {
        whereClause.arrival_date = { [Op.eq]: arrival_date }
    }

    if (list_for == "draft") {
        whereClause.created_by = user.user_code
        whereClause.status = {
            [Op.in]: ["draft"],
        }
    } else if (list_for == "history") {
        whereClause.status = {
            [Op.notIn]: ["draft"],
        }
    }

    if (po_number) {
        whereClausePO.po_number = po_number
    }

    const query = {
        where: whereClause,
        include: [
            {
                model: models.ExpeditingItem,
                as: "expediting_items",
                include: [
                    {
                        model: models.PurchaseOrderItem,
                        as: "purchase_order_item",
                        include:[
                            {
                                model: models.PurchaseOrderItemSchedule,
                                as: "purchase_order_item_schedules",
                            },
                        ]
                    },
                    {
                        model: models.ExpeditingPackaging,
                        as: "expediting_packagings",
                    },
                ],
            },
            {
                model: models.ExpeditingRecipient,
                as: "expediting_recipients",
            },
        ],
        order: [["updated_at", "DESC"]],
    }

    return await pagination(models.Expediting, query, req)
}

exports.getPOExpediting = async (req) => {
    const user = req.user
    const { po_number, material_number, destination } = req.query

    const whereClause = {}
    let whereClauseDestination = []

    if (req.params.vendor_number) {
        whereClause.vendor_number = req.params.vendor_number
    }

    if (po_number) {
        whereClause.po_number = { [Op.iLike]: `%${po_number}%` }
    }
    const destinationConditions = []

    if (destination) {
        destinationConditions.push({
            incoterms: { [Op.iLike]: `%${destination}%` },
        })

        if (destination === 'sampang') {
            const suffixes = ['MDRA', 'TJ2M', 'MDAC']
            destinationConditions.push({
                '$purchase_order_items.storage_location$': {
                    [Op.or]: suffixes.map(suffix => ({ [Op.like]: `%${suffix}` })),
                },
            })
        } else if (destination === 'tanjungwangi') {
            destinationConditions.push({
                '$purchase_order_items.storage_location$': {
                    [Op.like]: '%TJWB',
                },
            })
        }
    }

    const query = {
        where: {
            [Op.and]: [
                whereClause,
                ...(destinationConditions.length > 0 ? [{ [Op.or]: destinationConditions }] : []),
            ]
        },
        include: [
            {
                model: models.PurchaseOrderItem,
                as: "purchase_order_items",
                required:true,
                include:[
                    {
                        model: models.PurchaseOrderItemSchedule,
                        as: "purchase_order_item_schedules",
                        separate: true
                    },
                ]
            },
            {
                model: models.PurchasingGroup,
                as: "purchasing_groups",
                include:[{
                    model: models.Departement,
                    as: "departement",
                }]
            },
        ],
        subQuery:false,
        order: [["updated_at", "DESC"]],
        distinct: true,
    }

    return await pagination(models.PurchaseOrder, query, req)
}

exports.detail = async (req) => {
    return await models.Expediting.findOne({
        where: {
            expediting_number: req.params.expediting_number,
        },
        include: [
            {
                model: models.ExpeditingItem,
                as: "expediting_items",
                include: [
                    {
                        model: models.PurchaseOrderItem,
                        as: "purchase_order_item",
                        include:[
                            {
                                model: models.PurchaseOrderItemSchedule,
                                as: "purchase_order_item_schedules",
                            },
                        ]
                    },
                    {
                        model: models.ExpeditingPackaging,
                        as: "expediting_packagings",
                    },
                ],
            },
            {
                model: models.ExpeditingRecipient,
                as: "expediting_recipients",
            },
        ],
    })
}

exports.create = async (req) => {
    const payload = req.body
    const user = req.user

    // Generate Expediting Number
    var expediting = {}
    var expediting_number
    do {
        expediting_number = generate()
        expediting = await models.Expediting.findOne({
            where: {
                expediting_number: expediting_number,
            },
        })
    } while (expediting)

    const uploadedFields = ['delivery_order', 'purchase_order', 'coc', 'coo', 'sim', 'keur', 'stnk']
    let uploadDocument = {}

    // Create Expediting
    const transaction = await sequelize.transaction()
    try {
        uploadDocument = await uploadBinary(req, uploadedFields, 'expediting')

        const expediting = await models.Expediting.create(
            {
                expediting_number: expediting_number,
                representative_name: payload.representative_name,
                representative_phone: payload.representative_phone,
                destination: payload.destination,
                departure_date: payload.departure_date,
                arrival_date: payload.arrival_date,
                delivery_method: payload.delivery_method,
                driver_name: (payload.driver_name) ? payload.driver_name : null,
                driver_phone: (payload.driver_phone) ? payload.driver_phone : null,
                police_number: (payload.police_number) ? payload.police_number : null,
                sim: (req.files.sim) ? JSON.stringify(uploadDocument.sim) : null,
                stnk: (req.files.stnk) ? JSON.stringify(uploadDocument.stnk) : null,
                keur: (req.files.keur) ? JSON.stringify(uploadDocument.keur) : null,
                resi_number: (payload.resi_number) ? payload.resi_number : null,
                other_method: (payload.other_method) ? payload.other_method : null,
                incoterms: payload.incoterms.toUpperCase(),
                delivery_order: (req.files.delivery_order) ? JSON.stringify(uploadDocument.delivery_order) : null,
                purchase_order: (req.files.purchase_order) ? JSON.stringify(uploadDocument.purchase_order) : null,
                coc: (req.files.coc) ? JSON.stringify(uploadDocument.coc) : null,
                coo: (req.files.coo) ? JSON.stringify(uploadDocument.coo) : null,
                status: payload.status,
                created_by: user.user_code,
                updated_by: user.user_code,
                vendor_number: user.vendor_number,
            },
            { transaction, req, models }
        )
        // Create Expediting Item
        for (const item of payload.expediting_items) {
            const data = JSON.parse(item)
            data.expediting_number = expediting_number
            const purchaseOrderItem = await models.PurchaseOrderItem.findOne({
                where: {
                    po_item_code: data.po_item_code,
                },
            })

            if (!purchaseOrderItem) {
                const err = new Error(`Failed to find purchase order item ${data.po_item_code}`);
                err.statusCode = 404;
                throw err;
            }

            const expeditingPackaging = await models.ExpeditingPackaging.findOne({
                where: {
                    packaging_code: data.packaging_code,
                },
            })

            if (!expeditingPackaging) {
                const err = new Error(`Failed to find expediting packaging ${data.packaging_code}`);
                err.statusCode = 404;
                throw err;
            }

            const expeditingItem = await models.ExpeditingItem.create(data, {
                transaction,
                req,
                models,
            })
            if (payload.status == "processing") {
                if (
                    purchaseOrderItem.still_to_be_delivered_qty -
                        data.quantity <
                    0
                ) {
                    const err = new Error(`Purhcase Order Item ${purchaseOrderItem.po_item_code} out of stock`);
                    err.statusCode = 422;
                    throw err;
                }

                await purchaseOrderItem.update(
                    {
                        still_to_be_delivered_qty:
                            purchaseOrderItem.still_to_be_delivered_qty -
                            data.quantity,
                    },
                    { transaction, individualHooks: true, req, models }
                )
            }
        }

        // Create Expediting Supporting Recipient
        for (const item of payload.expediting_recipients) {
            const data = JSON.parse(item)
            const expeditingRecipient = await models.ExpeditingRecipient.create({
                expediting_number:expediting_number,
                recipient:data.recipient,
                po_number:data.po_number,
            }, {
                transaction,
                req,
                models,
            })
        }

        await transaction.commit()

        return await models.Expediting.findOne({
            where: {
                expediting_number: expediting_number,
            },
            include: [
                {
                    model: models.ExpeditingItem,
                    as: "expediting_items",
                    include: [
                        {
                            model: models.PurchaseOrderItem,
                            as: "purchase_order_item",
                            include:[
                                {
                                    model: models.PurchaseOrderItemSchedule,
                                    as: "purchase_order_item_schedules"
                                },
                            ]
                        },
                        {
                            model: models.ExpeditingPackaging,
                            as: "expediting_packagings",
                        },
                    ],
                },
                {
                    model: models.ExpeditingRecipient,
                    as: "expediting_recipients",
                },
            ],
        })
    } catch (error) {
        await transaction.rollback()
        throw error
    }

}

exports.update = async (req) => {
    const payload = req.body
    const user = req.user
    const uploadedFields = ['delivery_order', 'purchase_order', 'coc', 'coo', 'sim', 'keur', 'stnk']
    let uploadDocument = {}

    // Update Expediting
    const transaction = await sequelize.transaction()
    try {
        uploadDocument = await uploadBinary(req, uploadedFields)

        // Get Expediting
        const expediting = await models.Expediting.findOne({
            where: {
                expediting_number: req.params.expediting_number,
            },
            include: [
                {
                    model: models.ExpeditingItem,
                    as: "expediting_items",
                    include: [
                        {
                            model: models.PurchaseOrderItem,
                            as: "purchase_order_item",
                            include:[
                                {
                                    model: models.PurchaseOrderItemSchedule,
                                    as: "purchase_order_item_schedules"
                                },
                            ]
                        },
                        {
                            model: models.ExpeditingPackaging,
                            as: "expediting_packagings",
                        },
                    ],
                },
                {
                    model: models.ExpeditingRecipient,
                    as: "expediting_recipients",
                },
            ],
        })

        if (!expediting) {
            const err = new Error(`Expediting not found`);
            err.statusCode = 404;
            throw err;
        }

        if (expediting.status == "processing" && payload.status == "draft") {
            const err = new Error(`Can't update status into draft`);
            err.statusCode = 409;
            throw err;
        }

        const [updated, [updatedExpediting]] = await models.Expediting.update(
            {
                representative_name: payload.representative_name,
                representative_phone: payload.representative_phone,
                destination: payload.destination,
                departure_date: payload.departure_date,
                arrival_date: payload.arrival_date,
                delivery_method: payload.delivery_method,
                driver_name: (payload.driver_name) ? payload.driver_name : null,
                driver_phone: (payload.driver_phone) ? payload.driver_phone : null,
                police_number: (payload.police_number) ? payload.police_number : null,
                sim: (req.files.sim) ? JSON.stringify(uploadDocument.sim) : null,
                stnk: (req.files.stnk) ? JSON.stringify(uploadDocument.stnk) : null,
                keur: (req.files.keur) ? JSON.stringify(uploadDocument.keur) : null,
                resi_number: (payload.resi_number) ? payload.resi_number : null,
                other_method: (payload.other_method) ? payload.other_method : null,
                incoterms: payload.incoterms.toUpperCase(),
                delivery_order: (req.files.delivery_order) ? JSON.stringify(uploadDocument.delivery_order) : null,
                purchase_order: (req.files.purchase_order) ? JSON.stringify(uploadDocument.purchase_order) : null,
                coc: (req.files.coc) ? JSON.stringify(uploadDocument.coc) : null,
                coo: (req.files.coo) ? JSON.stringify(uploadDocument.coo) : null,
                status: payload.status,
                updated_by: user.user_code,
            },
            {
                where: { expediting_number: req.params.expediting_number },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        // Create Expediting Item
        let exist_expenditing_items = []
        for (const item of payload.expediting_items) {
            let data = JSON.parse(item)
            const purchaseOrderItem = await models.PurchaseOrderItem.findOne({
                where: {
                    po_item_code: data.po_item_code,
                },
            })

            if (!purchaseOrderItem) {
                const err = new Error(`Failed to find purchase order item ${data.po_item_code}`);
                err.statusCode = 404;
                throw err;
            }

            const existingExpediting = await models.ExpeditingItem.findOne({
                where: {
                    expediting_number: expediting.expediting_number,
                    po_item_code: data.po_item_code,
                },
            })

            if (existingExpediting) {
                const [updateExistingExpeditingItem, [expeditingItemUpdated]] =
                    await models.ExpeditingItem.update(
                        {
                            quantity: data.quantity,
                        },
                        {
                            where: {
                                id: existingExpediting.id,
                            },
                            transaction,
                            individualHooks: true,
                            req,
                            models,
                        }
                    )

                if (
                    updateExistingExpeditingItem === 0 &&
                    !expeditingItemUpdated
                ) {
                    const err = new Error("Failed to update expediting item");
                    err.statusCode = 409;
                    throw err;
                }

                if (payload.status == "processing") {
                    let newQty =
                        purchaseOrderItem.still_to_be_delivered_qty +
                        (existingExpediting.quantity - data.quantity)

                    if (expediting.status == "draft") {
                        newQty =
                            purchaseOrderItem.still_to_be_delivered_qty -
                            data.quantity
                    }

                    if (newQty < 0) {
                        const err = new Error(`Purhcase Order Item ${purchaseOrderItem.po_item_code} out of stock`);
                        err.statusCode = 422;
                        throw err;
                    }

                    await purchaseOrderItem.update(
                        {
                            still_to_be_delivered_qty: newQty,
                        },
                        { transaction, individualHooks: true, req, models }
                    )
                }

                exist_expenditing_items.push(data.po_item_code)
            } else {
                data.expediting_number = expediting.expediting_number
                const expeditingItem = await models.ExpeditingItem.create(
                    data,
                    {
                        transaction,
                        req,
                        models,
                    }
                )

                if (!expeditingItem) {
                    const err = new Error("Failed to create expediting item");
                    err.statusCode = 400;
                    throw err;
                }

                if (payload.status == "processing") {
                    if (
                        purchaseOrderItem.still_to_be_delivered_qty -
                            data.quantity <
                        0
                    ) {
                        const err = new Error(`Purhcase Order Item ${purchaseOrderItem.po_item_code} out of stock`);
                        err.statusCode = 422;
                        throw err;
                    }

                    await purchaseOrderItem.update(
                        {
                            still_to_be_delivered_qty:
                                purchaseOrderItem.still_to_be_delivered_qty -
                                data.quantity,
                        },
                        { transaction, individualHooks: true, req, models }
                    )
                }

                exist_expenditing_items.push(data.po_item_code)
            }
        }

        const notExpeditingItems = await models.ExpeditingItem.findAll({
            where: {
                expediting_number: expediting.expediting_number,
                po_item_code: {
                    [Op.notIn]: exist_expenditing_items,
                },
            },
        })
        for (const notExpeditingItem of notExpeditingItems) {
            await notExpeditingItem.destroy({
                transaction,
                individualHooks: true,
                req,
                models,
            })

            if (payload.status == "processing") {
                const purchaseOrderItem =
                    await models.PurchaseOrderItem.findOne({
                        where: {
                            po_item_code: notExpeditingItem.po_item_code,
                        },
                    })

                if (!purchaseOrderItem) {
                    const err = new Error("Failed to find purchase order item");
                    err.statusCode = 404;
                    throw err;
                }

                await purchaseOrderItem.update(
                    {
                        still_to_be_delivered_qty:
                            purchaseOrderItem.still_to_be_delivered_qty +
                            notExpeditingItem.quantity,
                    },
                    { transaction, individualHooks: true, req, models }
                )
            }
        }

        // Create Expediting Supporting Recipient
        await models.ExpeditingRecipient.destroy({
            where: {
                expediting_number: expediting.expediting_number,
            },
            transaction,
            individualHooks: true,
            req,
            models,
        })
        for (const item of payload.expediting_recipients) {
            const data = JSON.parse(item)
            const expeditingRecipient = await models.ExpeditingRecipient.create({
                expediting_number:expediting.expediting_number,
                recipient:data.recipient,
                po_number:data.po_number,
            }, {
                transaction,
                req,
                models,
            })
        }

        await transaction.commit()
        return await models.Expediting.findOne({
            where: {
                expediting_number: expediting.expediting_number,
            },
            include: [
                {
                    model: models.ExpeditingItem,
                    as: "expediting_items",
                    include: [
                        {
                            model: models.PurchaseOrderItem,
                            as: "purchase_order_item",
                            include:[
                                {
                                    model: models.PurchaseOrderItemSchedule,
                                    as: "purchase_order_item_schedules"
                                },
                            ]
                        },
                        {
                            model: models.ExpeditingPackaging,
                            as: "expediting_packagings",
                        },
                    ],
                },
                {
                    model: models.ExpeditingRecipient,
                    as: "expediting_recipients",
                },
            ],
        })
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.delete = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const expediting = await models.Expediting.findOne({
            where: {
                expediting_number: req.params.expediting_number,
            }
        })

        if (!expediting) {
            const err = new Error("expediting not found");
            err.statusCode = 404;
            throw err;
        }

        if (expediting.status == "processing") {
            const err = new Error("Can't delete expediting with status processing");
            err.statusCode = 409;
            throw err;
        }

        const deleted = await models.Expediting.destroy({
            where: { expediting_number: req.params.expediting_number },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        await transaction.commit()
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

function generate() {
    const characters = "0123456789"
    let result = ""
    for (let i = 0; i < 5; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length)
        result += characters[randomIndex]
    }
    return `EXP${moment().format("YYYYMMDD")}${result}`
}

exports.deleteItemRejected = async (req, expediting_number) => {
    const expediting = await models.Expediting.findOne({
        where: {
            expediting_number: expediting_number,
        },
        include: [
            {
                model: models.ExpeditingItem,
                as: "expediting_items",
                include: [
                    {
                        model: models.PurchaseOrderItem,
                        as: "purchase_order_item",
                        include:[
                            {
                                model: models.PurchaseOrderItemSchedule,
                                as: "purchase_order_item_schedules"
                            },
                        ]
                    },
                ],
            },
        ],
    })

    if (!expediting) {
        const err = new Error("Expediting not found");
        err.statusCode = 404;
        throw err;
    }

    if (expediting.status != "rejected"){
        const err = new Error("Expenditing status is not rejected");
        err.statusCode = 409;
        throw err;
    }

    const transaction = await sequelize.transaction()

    try {
        for (const expediting_item of expediting.expediting_items) {
            const [updatePurchaseItem, [purchaseItemUpdated]] =
                await models.PurchaseOrderItem.update(
                    {
                        still_to_be_delivered_qty:
                            expediting_item.purchase_order_item
                                .still_to_be_delivered_qty +
                            expediting_item.quantity,
                    },
                    {
                        where: {
                            id: expediting_item.purchase_order_item.id,
                        },
                        returning: true,
                        transaction,
                        individualHooks: true,
                        req,
                        models,
                    }
                )

            if (updatePurchaseItem === 0 && !purchaseItemUpdated) {
                throw new Error("Failed to update purhcase item")
            }
        }

        await transaction.commit()

        return expediting
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.getProcessingWarehouse = async (req, res) => {
    const expediting =  await models.Expediting.findAll({
        where: {
            status:"processing",
            approval_level: {[Op.iLike]:"warehouse%"}
        }
    })

    return await Promise.all(
        expediting.map(async (exp) => {
            const user = await models.User.findOne({
                where: { vendor_number: exp.vendor_number }
            });

            return {
                title: `${exp.expediting_number} - ${user?.name || "Unknown"}`,
                start: exp.arrival_date,
                end: exp.arrival_date,
                className: "bg-gradient-info",
            };
        })
    );
}

exports.summary = async (req, res) => {
    const result = {
        po:{outstanding_po:0, waiting:0, shipment:0, received:0},
        po_item:{outstanding_po:0, waiting:0, shipment:0, received:0}
    }

    const po_item_code = await models.PurchaseOrderItem.findAndCountAll({
        include: [{
            model: models.ExpeditingItem,
            as: "expediting_item",
            required: false
        }],
        where: {
            '$expediting_item$': null
        },
    });

    const po_number = po_item_code.rows.map((item) => {
        return item.po_number
    })

    const filterPO = po_number.filter((value, index, self) => self.indexOf(value) === index);

    const expeditingItem = await models.ExpeditingItem.findAll({
        include: [{
            model:models.Expediting,
            as: "expediting",
            attributes:['status', 'approval_level']
        }]
    })

    for(let i of expeditingItem){
        i = i.toJSON()
        if (!i.expediting.approval_level) continue;

        if(i.expediting.status === 'processing' && i.expediting.approval_level.includes('suptent')){
            result.po_item.waiting += 1
        } else if(i.expediting.status === 'processing' && i.expediting.approval_level.includes('warehouse_man')){
            result.po_item.shipment += 1
        } else if(i.expediting.status === 'approved' && i.expediting.approval_level.includes('warehouse_man')){
            result.po_item.received += 1
        }
    }

    result.po_item.outstanding_po = po_item_code.count
    result.po.outstanding_po = filterPO.length

    const expeditingItemPO = await models.Expediting.findAll({
        attributes: ['status', 'approval_level'],
        include: [
            {
                model: models.ExpeditingItem,
                as: "expediting_items",
                include: [
                    {
                        model: models.PurchaseOrderItem,
                        as: "purchase_order_item",
                    }
                ],
                group:["$expediting_items$.po_number"]
            }
        ]
    })

    let PO = []
    for(let i of expeditingItemPO){
        if (!i.approval_level) continue;
        if(i.status === 'processing' && i.approval_level.includes('suptent')){
            result.po.waiting += 1
        } else if(i.status === 'processing' && i.approval_level.includes('warehouse_man')){
            result.po.shipment += 1
        } else if(i.status === 'approved' && i.approval_level.includes('warehouse_man')){
            result.po.received += 1
        }
    }
    return result
}

exports.tracking = async (req, res) => {
    const {material_number, po_number} = req.params
    let data = []
    const foundMaterialNumberAndPoItemCode = await models.PurchaseOrderItem.findAll({
        where:{
            material_number:material_number,
        },
        include:[
            {
                model:models.PurchaseOrder,
                as: "purchase_order",
                where:{
                    po_number:po_number
                }
            }
        ]
    })

    if(foundMaterialNumberAndPoItemCode.length === 0){
        const err = new Error("Material Number and PO Item Code is not found in PO Released");
        err.statusCode = 404;
        throw err;
    }

    for(let i of foundMaterialNumberAndPoItemCode){
        const foundPoItemCode = await models.ExpeditingItem.findAll({
            where:{
                po_item_code:i.po_item_code,
            }
        })

        if(foundPoItemCode.length === 0){
            data.push({
                expediting_number:i.po_item_code,
                status:'outstanding_po',
            })
        }

        for(let i of foundPoItemCode){
            const foundInExpediting = await models.Expediting.findOne({
                where:{
                    expediting_number:i.expediting_number
                }
            })

            if(foundInExpediting.status === 'rejected'){
                data.push({
                    expediting_number:i.expediting_number,
                    status:'rejected',
                })
            }
            else if(foundInExpediting.status === 'draft'){
                data.push({
                    expediting_number:i.expediting_number,
                    status:'draft',
                })
            }
            else if(foundInExpediting.approval_level.includes('suptent') && foundInExpediting.status === 'processing'){
                data.push({
                    expediting_number:i.expediting_number,
                    status:'waiting',
                })
            } else if (foundInExpediting.approval_level.includes('warehouse_man') && foundInExpediting.status === 'processing') {
                data.push({
                    expediting_number:i.expediting_number,
                    status:'shipment',
                })
            } else if (foundInExpediting.approval_level.includes('warehouse_man') && foundInExpediting.status === 'approved') {
                data.push({
                    expediting_number:i.expediting_number,
                    status:'received',
                })
            }
        }
    }

    return data
}

exports.nextApproval = async (req) => {
    const { expediting_number } = req.params;

    const expediting = await models.Expediting.findOne({
        where: { expediting_number },
        include: [
            {
                model: models.User,
                as: "created_by_expediting",
            }
        ]
    });

    if (!expediting) {
        const err = new Error("Expediting not found");
        err.statusCode = 404;
        throw err;
    }

    const expeditingUser = {};

    // Helper untuk tambahkan user dan delegasinya
    const pushWithDelegation = async (key, user) => {
        if (!expeditingUser[key]) expeditingUser[key] = [];

        expeditingUser[key].push({
            name: user.name,
            user_code: user.user_code,
            email: user.email
        });

        const delegation = await getDelegation(user.user_code);
        for (const d of delegation) {
            expeditingUser[key].push({
                name: d.name,
                user_code: d.user_code,
                email: d.email
            });
        }
    };

    // Vendor
    await pushWithDelegation('vendor', expediting.created_by_expediting);

    // Tentukan lokasi berdasarkan incoterms
    const location = (expediting.incoterms || '').toLowerCase().includes('tanjung') ? 'tanjung' : 'sampang';

    // Helper untuk ambil semua user dari role tertentu
    const getUsersByRole = async (role_code) => {
        return models.User.findAll({
            attributes: ['name', 'email', 'user_code'],
            include: [{
                model: models.Role,
                as: "roles",
                where: { role_code },
                attributes: [],
                through: { attributes: [] }
            }]
        });
    };

    // Suptent + Delegasi
    const suptents = await getUsersByRole(`suptent_${location}`);
    await Promise.all(suptents.map(user => pushWithDelegation(`suptent_${location}`, user)));

    // Warehouse + Delegasi
    const warehouses = await getUsersByRole(`warehouse_man_${location}`);
    await Promise.all(warehouses.map(user => pushWithDelegation(`warehouse_man_${location}`, user)));

    return expeditingUser;
};

const getDelegation = async (user_code) => {
    const userHCML = await otherDB.getOtherDB(
        `SELECT * FROM public.employee_view WHERE "id"=$1`,
        process.env.DB_PMD,
        [user_code]
    );

    if (!userHCML || !userHCML.length) return [];

    const delegation = await otherDB.getOtherDB(
        `SELECT * FROM public.authority
         WHERE "id"=$1
           AND ("startDate" <= to_timestamp($2 / 1000)
             AND "endDate" >= to_timestamp($3 / 1000))`,
        process.env.DB_PMD,
        [userHCML[0].positionId, moment.now(), moment.now()]
    );

    if (!delegation || !delegation.length) return [];

    const delegationIds = delegation.map(d => d.delegationId);
    const users = await models.User.findAll({
        where: { user_code: delegationIds },
        attributes: ['name', 'email', 'user_code']
    });

    return users;
};