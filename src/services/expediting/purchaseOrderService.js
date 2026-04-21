const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const moment = require("moment");

exports.view = async (req) => {
    const user = req.user
    const { po_number, material_number, destination } = req.query

    const whereClause = {}
    
    let where_po = false

    let purchase_orders = []

    if (user.vendor_number) {
        whereClause.vendor_number = user.vendor_number
    } else {
        whereClause.vendor_number = null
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

    if (material_number) {
        const purchaseOrderItem = await models.PurchaseOrderItem.findAll({
            where: {
                material_number: material_number,
            },
        })

        if (!purchaseOrderItem || purchaseOrderItem.length == 0) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }

        if (purchase_orders.length > 0) {
            const po_numbers = purchaseOrderItem.map((poi) => poi.po_number)

            purchase_orders = purchase_orders.filter((po_number) =>
                po_numbers.includes(po_number)
            )
        } else {
            purchaseOrderItem.map((po_items) => {
                purchase_orders.push(po_items.po_number)
            })
        }
        where_po = true
    }

    if(where_po){
        whereClause.po_number = purchase_orders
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
                where:{
                    still_to_be_delivered_qty:{
                        [Op.gt]: 0
                    }
                },
                required:true,
                include:[
                    {
                        model: models.PurchaseOrderItemSchedule,
                        as: "purchase_order_item_schedules",
                        separate: true
                    }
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
        subQuery: false,
        order: [["updated_at", "DESC"]],
        distinct: true,
    }

    return await pagination(models.PurchaseOrder, query, req)
}

exports.createOrUpdate = async (req) => {
    const payload = req.body

    const transaction = await sequelize.transaction()
    try {
        const [purchaseOrder, created] = await models.PurchaseOrder.upsert(
            {
                po_number: payload.po_number.slice(-9),
                vendor_number: payload.vendor_number.slice(-7),
                po_date: moment(payload.po_date).format('YYYY-MM-DD'),
                incoterms: (payload.incoterms != null) ? payload.incoterms.toUpperCase() : '',
                purchasing_group: payload.purchasing_group,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return purchaseOrder
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}