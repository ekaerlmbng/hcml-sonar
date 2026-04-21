const { Op, where, literal } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const EuPlantService = require("./euPlantService")
const EuLocationService = require("./euLocationService")
const EuColloquialService = require("./euColloquialService")
const purchaseOrderService = require('../expediting/purchaseOrderService')
const purchaseOrderItemService = require('../expediting/purchaseOrderItemService')
const xlsx = require("xlsx")
const path = require("path")
const moment = require("moment")
const generateCode = require("../../helpers/generateCode")
const storagePath = require("../../config/storage")
const transactionLogService = require("../transactionLogService");
const getMaterialFromCronService = require("../sap/scripts/getMaterialFromCronService");
const getMaterialStockFromCronService = require("../sap/scripts/getMaterialStockFromCronService");
const getPurchaseOrderCronService = require("../sap/scripts/getPurchaseOrderCronService");
const crypto = require("crypto");
const {fail} = require("../../utils/response");
const fs = require('fs');

const createOrUpdate = async (req) => {
    const {
        material_number,
        material_type,
        material_group,
        uom,
        uom_sap,
        short_description,
        long_description,
        source_type,
        condition,
        category,
        description,
        purchase_order,
        vendor,
        manufacture,
        part_number,
        delivery_order,
        cargo_manifest,
        date
    } = req.body

    let newMaterialNumber
    let existEuMaterial

    if (!material_number) {
        do {
            newMaterialNumber = `MN${generateCode.getCode()}`
            existEuMaterial = await models.EuMaterial.findOne({
                where: { material_number: newMaterialNumber },
            })
        } while (existEuMaterial)
    }

    const user = req.user
    const transaction = await sequelize.transaction()
    try {
        const [euMaterial, created] = await models.EuMaterial.upsert(
            {
                material_number: !material_number ? newMaterialNumber : material_number,
                material_type: material_type || null,
                material_group: material_group || null,
                uom: uom || null,
                uom_sap: uom_sap || null,
                short_description: short_description || null,
                long_description: long_description || null,
                source_type: source_type || null,
                condition: condition || null,
                category: category || null,
                description: description || null,
                purchase_order: purchase_order || null,
                vendor: vendor || null,
                manufacture: manufacture || null,
                part_number: part_number || null,
                delivery_order: delivery_order || null,
                cargo_manifest: cargo_manifest || null,
                date: date || null,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()
        return euMaterial
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

const update = async (req) => {
    const {
        material_type,
        material_group,
        uom,
        short_description,
        long_description,
        source_type,
        eu_plants,
        eu_locations,
        eu_colloquials,
        manufacture,
        part_number,
    } = req.body

    let temp = req.body
    const user = req.user
    const transaction = await sequelize.transaction()
    try {
        let [euMaterial, updated] = await models.EuMaterial.update(
            {
                // material_type: material_type,
                material_group: material_group ? material_group : null,
                uom: uom,
                short_description: short_description,
                long_description: long_description,
                source_type: source_type,
                manufacture: manufacture,
                part_number: part_number,
                updated_by: user.user_code,
            },
            {
                where: { material_number: req.params.material_number },
                transaction,
                req,
                models,
            }
        )

        euMaterial = await models.EuMaterial.findOne({
            where: {
                material_number: req.params.material_number,
            },
        })

        if(source_type === 'excel'){
            if (eu_plants) {
                for (let i of eu_plants) {
                    req.body = {
                        eu_plant_code: i.eu_plant_code,
                        material_number: req.params.material_number,
                        plant: i.plant,
                        safety_stock: i.safety_stock,
                        mrp_type: i.mrp_type
                    }
                    await EuPlantService.createOrUpdate(req)
                }
            }
            if (eu_locations) {
                for (let i of eu_locations) {
                    const euLocation = await models.EuLocation.findOne({
                        where: {eu_location_code:i.eu_location_code},
                    })

                    req.body = {
                        material_number: req.params.material_number,
                        eu_location_code: i.eu_location_code,
                        plant_location: i.plant_location,
                        soh: parseInt(i.soh),
                        soh_sap: 0,
                        storage_bin: i.storage_bin
                    }
                    await EuLocationService.createOrUpdate(req)

                    if(parseInt(euLocation.soh) != parseInt(i.soh)) {
                        req.body.category = euMaterial.category
                        req.body.purchase_order = euMaterial.purchase_order
                        req.body.vendor = euMaterial.vendor
                        req.body.date = euMaterial.date

                        req.body = {
                            log_code: 'HM',
                            log_type: 'material_movement',
                            log_key: req.params.material_number,
                            message: 'The material location has been update.',
                            note: 'stock update',
                            result: 'update',
                            data:JSON.stringify(req.body)
                        }
                        await transactionLogService.create(req)
                    }
                }
            }
        }

        if (eu_colloquials) {
            await models.EuColloquial.destroy({
                where: { material_number: req.params.material_number },
            })
            for (let i of eu_colloquials) {
                req.body = {
                    material_number: req.params.material_number,
                    colloquial: i.colloquial
                }
                if(i.id){
                    req.body.id = i.id
                }
                await EuColloquialService.createOrUpdate(req)
            }
        }

        await transaction.commit()

        return euMaterial
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

const getECommerce = async (req) => {
    const { search, condition, location, availibility, mrp_type, manufacture_ref, manufacture, commodity, source_type, purchasing_group } = req.query
    const whereClause = {}
    const whereClauseRelations = []
    let material_numbers = []
    let where_material = false
    let plantLocation = null

    if (condition) {
        whereClause.condition = condition
    }

    if (source_type) {
        whereClause.source_type = source_type
    }

    if(commodity){
        whereClause.material_group = commodity
    }

    if (search) {
        const euColloquial = await models.EuColloquial.findAll({
            where: {
                colloquial:{[Op.iLike]:`%${search}%`}
            },
        })

        if (!euColloquial || euColloquial.length == 0) {
            whereClause[Op.or] = [
                { material_number: { [Op.iLike]: `%${search}%` } },
                { short_description: { [Op.iLike]: `%${search}%` } },
                { long_description: { [Op.iLike]: `%${search}%` } },
            ]
        } else {
            if (material_numbers.length > 0) {
                const eu_colloquial_numbers = euColloquial.map((eu) => eu.material_number)
    
                material_numbers = material_numbers.filter((material_number) =>
                    eu_colloquial_numbers.includes(material_number)
                )
            } else {
                euColloquial.map((eu_colloquial) => {
                    material_numbers.push(eu_colloquial.material_number)
                })
            }
            where_material = true
    
            whereClause[Op.or] = [
                { material_number: { [Op.in]: material_numbers } },
                { short_description: { [Op.iLike]: `%${search}%` } },
                { long_description: { [Op.iLike]: `%${search}%` } },
            ]
        }
    }

    if (manufacture) {
        var manufactur = await models.Manufactur.findAll({
            where: {
                [Op.or]:[
                    {manufacture_code: manufacture},
                    {manufacture_name: manufacture},
                ]
            },
        })
        
        if (!manufactur) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }
        const manufactur_data = manufactur.map(
            (mn) => mn.manufacture_code
        )

        const eu_manufacturers = await models.EuManufacturers.findAll({
            where: {
                manufacture_code: {[Op.in]: manufactur_data},
            },
        })

        if (!eu_manufacturers || eu_manufacturers.length == 0) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }

        if (material_numbers.length > 0) {
            const eu_manufacturers_number = eu_manufacturers.map(
                (eu) => eu.material_number
            )
            material_numbers = material_numbers.filter((material_number) =>
                eu_manufacturers_number.includes(material_number)
            )
        } else {
            eu_manufacturers.map((eu_manufacturers) => {
                material_numbers.push(eu_manufacturers.material_number)
            })
        }
        where_material = true
    }

    if (manufacture_ref) {
        const euManufacturer = await models.EuManufacturers.findAll({
            where: {
                manufacture_ref:{[Op.iLike]:`%${manufacture_ref}%`}
            },
        })

        if (!euManufacturer || euManufacturer.length == 0) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }
         
        if (material_numbers.length > 0) {
            const eu_manufacturer_numbers = euManufacturer.map((eu) => eu.material_number)
    
            material_numbers = material_numbers.filter((material_number) =>
                eu_manufacturer_numbers.includes(material_number)
            )
        } else {
            euManufacturer.map((eu_manufacturer) => {
                material_numbers.push(eu_manufacturer.material_number)
            })
        }
        where_material = true
    }

    if (location) {
        plantLocation = await models.PlantLocation.findAll({
            where: {
                location: {[Op.in]: Array.isArray(location) ? location : [location]},
            },
        })

        if (!plantLocation) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }
        const plant_location = plantLocation.map(
            (pl) => pl.plant_location
        )

        const eu_locations = await models.EuLocation.findAll({
            where: {
                plant_location: {[Op.in]: plant_location},
            },
        })

        if (!eu_locations || eu_locations.length == 0) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }

        if (material_numbers.length > 0) {
            const eu_location_numbers = eu_locations.map(
                (eu) => eu.material_number
            )
            material_numbers = material_numbers.filter((material_number) =>
                eu_location_numbers.includes(material_number)
            )
        } else {
            eu_locations.map((eu_location) => {
                material_numbers.push(eu_location.material_number)
            })
        }
        where_material = true
    }

    if (mrp_type) {
        const euPlants = await models.EuPlant.findAll({
            where: {
                mrp_type: mrp_type,
                ...(plantLocation && plantLocation.length > 0 && {
                    plant: {[Op.in]: plantLocation.map(loc => loc.plant)},
                }),
            },
        })

        if (!euPlants || euPlants.length == 0) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }

        if (material_numbers.length > 0) {
            const eu_plant_numbers = euPlants.map((eu) => eu.material_number)

            material_numbers = material_numbers.filter((material_number) =>
                eu_plant_numbers.includes(material_number)
            )
        } else {
            euPlants.map((eu_plant) => {
                material_numbers.push(eu_plant.material_number)
            })
        }
        where_material = true
    }

    if (availibility) {
        let euLocations = null

        if (availibility == "yes") {
            euLocations = await models.EuLocation.findAll({
                where: {
                    soh: {
                        [Op.gt]: 0,
                    },
                    ...(plantLocation && plantLocation.length > 0 && {
                        plant_location: {
                            [Op.in]: plantLocation.map(loc => loc.plant_location),
                        },
                    }),
                },
            })
        } else if (availibility == "no") {
            euLocations = await models.EuLocation.findAll({
                where: {
                    soh: {
                        [Op.lte]: 0,
                    },
                    ...(plantLocation && plantLocation.length > 0 && {
                        plant_location: {
                            [Op.in]: plantLocation.map(loc => loc.plant_location),
                        },
                    }),
                },
            })
        }

        if (!euLocations || euLocations.length == 0) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }

        if (material_numbers.length > 0) {
            const eu_location_numbers = euLocations.map(
                (eu) => eu.material_number
            )
            material_numbers = material_numbers.filter((material_number) =>
                eu_location_numbers.includes(material_number)
            )
        } else {
            euLocations.map((eu_location) => {
                material_numbers.push(eu_location.material_number)
            })
        }
        where_material = true
    }

    if (purchasing_group) {
        const purchasingGroups = await models.PurchasingGroup.findOne({
            where: {
                purchasing_group:{[Op.iLike]:`%${purchasing_group}%`}
            },
        })

        if (!purchasingGroups) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }

        whereClause.purchasing_group = purchasingGroups.purchasing_group;
    }

    if (where_material) {
        whereClause.material_number = { [Op.in]: material_numbers }
    }

    const query = {
        where:whereClause,
        include: [
            {
                model: models.MaterialGroup,
                as: "material_groups",
            },
            {
                model: models.EuMaterialImage,
                as: "eu_material_images",
            },
            {
                model: models.EuPlant,
                as: "eu_plants",
                include: [
                    {
                        model: models.Plant,
                        as: "plants",
                    },
                ],
            },
            {
                model: models.EuLocation,
                as: "eu_locations",
                include: [
                    {
                        model: models.PlantLocation,
                        as: "plant_locations",
                    },
                ],
            },
            {
                model: models.EuColloquial,
                as: "eu_colloquials",
            },
            {
                model: models.EuManufacturers,
                as: "eu_manufacturers",
                include: [
                    {
                        model: models.Manufactur,
                        as: "manufactures"
                    },
                ],
            },
            {
                model: models.PurchasingGroup,
                as: "purchasing_groups",
            },
            {
                model: models.EuAttachment,
                as: "eu_attachments",
            },
            {
                model: models.EuCharacteristicValue,
                as: "eu_char_values",
                include: [
                    {
                        model: models.CharacteristicItemName,
                        as: "characteristic_item_name",
                    },
                    {
                        model: models.CharacteristicItemNameValue,
                        as: "char_item_value",
                    },
                ],
            },
            {
                model: models.EuKeyword,
                as: "eu_keywords",
            },
            {
                model: models.EuValuation,
                as: "eu_valuations",
            },
            {
                model: models.EuMcr,
                as: "eu_mcrs",
            },
        ],
        distinct: true,
    }
    return await pagination(models.EuMaterial, query, req)
}

const getECommerceDetail = async (material_number) => {
    let euMaterial = await models.EuMaterial.findOne({
        where: {
            material_number,
        },
        include: [
            {
                model: models.MaterialGroup,
                as: "material_groups",
            },
            {
                model: models.ItemName,
                as: "item_name_detail",
            },
            {
                model: models.EuMaterialImage,
                as: "eu_material_images",
            },
            {
                model: models.EuPlant,
                as: "eu_plants",
                include: [
                    {
                        model: models.Plant,
                        as: "plants",
                    },
                    {
                        model: models.PurchasingGroup,
                        as: "purchasing_group",
                    },
                ],
            },
            {
                model: models.EuLocation,
                as: "eu_locations",
                include: [
                    {
                        model: models.PlantLocation,
                        as: "plant_locations",
                    },
                ],
            },
            {
                model: models.EuColloquial,
                as: "eu_colloquials"
            },
            {
                model: models.EuMcr,
                as: "eu_mcrs"
            },
            {
                model: models.EuManufacturers,
                as: "eu_manufacturers",
                include: [
                    {
                        model: models.Manufactur,
                        as: "manufactures"
                    },
                ],
            },
            {
                model: models.PurchasingGroup,
                as: "purchasing_groups",
            },
            {
                model: models.EuAttachment,
                as: "eu_attachments",
            },
            {
                model: models.EuCharacteristicValue,
                as: "eu_char_values",
                include: [
                    {
                        model: models.CharacteristicItemName,
                        as: "characteristic_item_name",
                        include: [
                            {
                                model: models.Characteristic,
                                as: "char",
                            },
                        ],
                    },
                    {
                        model: models.CharacteristicItemNameValue,
                        as: "char_item_value",
                    },
                ],
            },
            {
                model: models.EuKeyword,
                as: "eu_keywords",
            },
            {
                model: models.EuValuation,
                as: "eu_valuations",
                include:[
                    {
                        model: models.Plant,
                        as: "valuation_area_detail",
                    },
                    {
                        model: models.ValuationClass,
                        as: "val_class_detail",
                    },
                ]
            },
            {
                model: models.EuMcr,
                as: "eu_mcrs",
            },
        ],
        distinct: true,
    })

    if (euMaterial) {
        euMaterial = euMaterial.toJSON();
        if(euMaterial.source_type === 'excel'){
            euMaterial.purchase_order = await models.PurchaseOrder.findAll({
                where: {
                    po_number:euMaterial.purchase_order
                },
                include:[
                    {
                        model: models.PurchaseOrderItem,
                        as: "purchase_order_items",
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
                ]
            })

            euMaterial.eu_manufacturers = [
                {
                    "material_number": euMaterial.material_number,
                    "manufacture_ref": euMaterial.part_number,
                    "manufactures":{
                        "manufacture_name": euMaterial.manufacture,
                    }
                }
            ]
        }
        else if(euMaterial.source_type === 'sap'){
            euMaterial.purchase_order = await models.PurchaseOrder.findAll({
                include:[
                    {
                        model: models.PurchaseOrderItem,
                        as: "purchase_order_items",
                        where:{
                            material_number:euMaterial.material_number,
                        },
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
                ]
            })
        }

        return euMaterial
    } else {
        const err = new Error(`material not found`);
        err.statusCode = 404;
        throw err;
    }
}

const importCatalog = async (req) => {
    const temp = storagePath.temp ? storagePath.temp + `/${req.file.filename}` : path.join(__dirname, "../../storage/temp", req.file.filename)
    let data = []
    let material_number = []
    try {
        const workbook = xlsx.readFile(temp)
        for (let h of workbook.SheetNames) {
            const sheet = workbook.Sheets[h]
            const jsonData = xlsx.utils.sheet_to_json(sheet)
            if (h.toLocaleLowerCase() === "material") {
                for (let i of jsonData) {
                    const exMaterialNumber = `EX-${i.Material_Number}`

                    const requiredFields = [
                        'UOM', 'Description', 'Category',
                        'Purchase_Order', 'Vendor', 'Condition'
                    ];

                    const fieldEmpty = getEmptyRequiredFields(i, requiredFields)

                    if (fieldEmpty.length > 0) {
                        data.push({
                            material_number:i.Material_Number,
                            empty_value:fieldEmpty,
                        })
                    } else {
                        // eu_materials
                        
                        const material = await models.EuMaterial.findOne({
                            where:{material_number:exMaterialNumber}
                        })

                        req.body = {
                            material_number: exMaterialNumber,
                            uom: i.UOM,
                            short_description: i['Short Text'],
                            long_description: i.Description,
                            source_type: "excel",
                            condition: i.Condition,
                            category: i.Category,
                            purchase_order: i.Purchase_Order,
                            vendor: i.Vendor,
                            manufacture: i.Manufacture,
                            part_number: i['Part Number'],
                            delivery_order: i['Delivery Order'],
                            cargo_manifest: i['Cargo Manifest'],
                            date: (i.Date) ? parseExcelDate(i.Date) : null,
                        }
                        await createOrUpdate(req)

                        const euPlant = await models.EuPlant.findOne({
                            where: {
                                material_number: exMaterialNumber,
                            },
                        })

                        // eu_plants
                        req.body = {
                            eu_plant_code: `${JSON.stringify(exMaterialNumber).padStart(18, "0")}-PMDR`,
                            material_number: exMaterialNumber,
                            plant: 'PMDR',
                            mrp_type: (euPlant) ? euPlant.mrp_type : "",
                            safety_stock: (euPlant) ? euPlant.safety_stock : 0
                        }
                        await EuPlantService.createOrUpdate(req)
                    }
                }
            } else if (h.toLocaleLowerCase() === "location") {
                for (let i of jsonData) {
                    const exMaterialNumber = `EX-${i.Material_Number}`
                    material_number.push(`EX-${i.Material_Number}`)
                    const euPlant = await models.EuPlant.findOne({
                        where: {
                            material_number: exMaterialNumber,
                        },
                    })

                    const euMaterial = await models.EuMaterial.findOne({
                        where: {
                            material_number: exMaterialNumber,
                        },
                    })
                    if(euPlant){
                        const requiredFields = [
                            'Material_Number',
                            'Location',
                            'Bin_Loc',
                            'SOH'
                        ];
                        const fieldEmpty = getEmptyRequiredFields(i, requiredFields)
                        if (fieldEmpty.length > 0) {
                            data.push({
                                material_number:i.Material_Number,
                                location:i.Location,
                                empty_value:fieldEmpty,
                            })
                        } else {
                            const eu_location_code = `${exMaterialNumber}-${euPlant.plant}-${i.Location}`
                            const location = await models.EuLocation.findOne({
                                where:{
                                    eu_location_code:eu_location_code
                                }
                            })

                            const euMaterial = await models.EuMaterial.findOne({
                                where:{
                                    material_number:exMaterialNumber,
                                }
                            })

                            req.body = {
                                eu_location_code: eu_location_code,
                                material_number: exMaterialNumber,
                                plant_location: `${euPlant.plant}-${i.Location}`,
                                soh: (location) ? parseInt(location.soh) + parseInt(i.SOH) : parseInt(i.SOH),
                                receipt_qty: parseInt(i.SOH),
                                soh_sap: 0,
                                storage_bin: i.Bin_Loc
                            }
                            await EuLocationService.createOrUpdate(req)

                            req.body.category = i.Category
                            req.body.purchase_order = euMaterial.purchase_order
                            req.body.vendor = euMaterial.vendor
                            req.body.date = euMaterial.date
                            req.body = {
                                log_code: 'HM',
                                log_type: 'material_movement',
                                log_key: exMaterialNumber,
                                message: `The material location has been ${(location) ? 'accumulated' : 'create'}.`,
                                note: 'accumulated',
                                result: (location) ? 'accumulated' : 'create',
                                data:JSON.stringify(req.body)
                            }
                            await transactionLogService.create(req)
                        }
                    }
                }
            }
        }
        const euMaterial = await models.EuMaterial.findAll({
            where:{
                material_number:{[Op.in]:material_number},
                source_type:'excel',
            },
            include:[{
                model:models.EuLocation,
                as: "eu_locations",
            }]
        })

        for(let i of euMaterial) {
            if(i.eu_locations.length === 0){
                req.params.material_number = i.material_number
                await models.TransactionLog.destroy({
                    where: {log_key:`EX-${exMaterialNumber}`}
                })
                await deleteMaterial(req)
                data.push({
                    material_number:parseInt(i.material_number.substring(3)),
                    empty_value:'Empty Eu Location',
                })
            }
        }
        return data
    } catch (e) {
        throw e
    }
}

const parseExcelDate = (excelDate) => {
    const parseDate = new Date((excelDate - 25569) * 86400 * 1000);
    return moment(parseDate).format("YYYY-MM-DD HH:mm:ss")
};

const getSohSafetyStock = async (req) => {
    const { material_number } = req.query
    let whereClause = {}

    if (material_number) {
        whereClause.material_number = material_number
    }

    const query = {
        subQuery: false,
        where: whereClause,
        attributes: [
            'material_number',
            [sequelize.fn('SUM', sequelize.col('eu_locations.soh')), 'totalSoh'],
            [sequelize.fn('SUM', sequelize.col('eu_plants.safety_stock')), 'totalSafetyStock'],
        ],
        include: [
            {
                model: models.EuLocation,
                as: 'eu_locations',
                attributes: [],
                required: false,
            },
            {
                model: models.EuPlant,
                as: 'eu_plants',
                attributes: [],
                required: false,
            },
        ],
        group: ['EuMaterial.material_number'],
        having: sequelize.literal(
            'SUM("eu_locations"."soh") < SUM("eu_plants"."safety_stock")'
        ),
    };

    return await pagination(models.EuMaterial, query, req)
}

const exportUpdateStock = async (req, res) => {
    const { material_number } = req.query;
    const whereClause = material_number ? { material_number } : {};

    const euLocation = await models.EuLocation.findAll({
        where: whereClause,
        include: [
            {
                model: models.EuMaterial,
                as: "eu_materials",
                include: [
                    {
                        model: models.EuManufacturers,
                        as: "eu_manufacturers",
                        attributes: ['manufacture_ref']
                    }
                ]
            },
            {
                model: models.PlantLocation,
                as: "plant_locations"
            }
        ]
    });

    const data = euLocation.map((eu) => {
        const material = eu.eu_materials || {};
        const manufactureRefs = material.eu_manufacturers?.map(m => m.manufacture_ref).join(', ') || '';

        return {
            Type: material.source_type || '',
            Category: material.source_type === 'sap' ? 'Inventory' : material.category || '',
            Sloc: eu.plant_locations?.location || '',
            "Material Number": eu.material_number || '',
            Description: material.long_description || '',
            "Part Number/Serial Number": material.source_type === 'sap' ? manufactureRefs : material.part_number || '',
            "Bin Loc": eu.storage_bin || '',
            "Stock On Hand": eu.soh || 0,
            "Unit Of Measure": material.uom || ''
        };
    });

    const headers = [
        "Type", "Category", "Sloc", "Material Number", "Description",
        "Part Number/Serial Number", "Bin Loc", "Stock On Hand", "Unit Of Measure"
    ];

    const worksheet = data.length
        ? xlsx.utils.json_to_sheet(data)
        : xlsx.utils.aoa_to_sheet([headers]);

    if (data.length) {
        worksheet['!cols'] = headers.map((key) => {
            const maxLen = Math.max(
                key.length,
                ...data.map(row => (row[key] ? row[key].toString().length : 0))
            );
            return { wch: maxLen + 2 };
        });
    }

    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "Stock");

    const fileName = `Export Update Stock${material_number ? ` ${material_number}` : ''}.xlsx`;
    const filePath = path.join(process.cwd(), 'src/storage/exports', fileName);

    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' }));

    return filePath;
}

const exportMaterialMovement = async (req, res) => {
    const { material_number, activity, startDate, endDate } = req.query;
    const whereClause = {
        log_code: 'HM',
        data: { [Op.not]: null }
    };

    if (material_number) whereClause.log_key = material_number;
    if (activity) whereClause.log_type = activity;
    if (startDate) {
        whereClause.created_at = {
            [Op.between]: [
                moment(startDate).startOf('day').toDate(),
                moment(endDate).endOf('day').toDate()
            ]
        };
    }

    const transactionLog = await models.TransactionLog.findAll({
        where: whereClause,
        order: [['log_key', 'ASC'], ['created_at', 'ASC']]
    });

    const logKeys = [...new Set(transactionLog.map(t => t.log_key))];

    const euMaterials = await models.EuMaterial.findAll({
        where: { material_number: logKeys },
        include: [{
            model: models.EuManufacturers,
            as: 'eu_manufacturers',
            attributes: ['manufacture_ref']
        }]
    });
    const materialMap = Object.fromEntries(
        euMaterials.map(m => [m.material_number, m])
    );

    const plantLocationKeys = [...new Set(transactionLog.map(t => {
        const data = JSON.parse(t.data || '{}');
        return data.plant_location;
    }).filter(Boolean))];

    const plantLocations = await models.PlantLocation.findAll({
        where: { plant_location: plantLocationKeys }
    });
    const plantMap = Object.fromEntries(
        plantLocations.map(p => [p.plant_location, p])
    );

    const data = transactionLog.map(tl => {
        const json = JSON.parse(tl.data);
        const material = materialMap[tl.log_key] || {};
        const plant = plantMap[json.plant_location] || {};
        const isExcel = material.source_type === 'excel';
        const isSAP = material.source_type === 'sap';
        const manufacturer = isSAP ? material.eu_manufacturers?.map(m => m.manufacture_ref).join(', ') : material.part_number;

        return {
            Timestamp: moment(tl.created_at).format('DD/MM/YYYY H:mm'),
            Activity: tl.result,
            "Delivery Order": isExcel ? material.delivery_order : json.delivery_order,
            "Cargo Manifest": isExcel ? material.cargo_manifest : json.cargo_manifest,
            Category: material.category || '',
            Sloc: plant.location_description || '',
            "Material Number": tl.log_key,
            Description: material.long_description || '',
            "Part Number/Serial Number": manufacturer || '',
            "Receipt Qty": json.receipt_qty || '',
            "Issued Qty": json.issued_qty || '',
            "Stock of Hand": (json.soh) ? json.soh : 0,
            "Unit Of Measure": material.uom || '',
            "Purchase Order": (json.purchase_order) ? json.purchase_order : '',
            "Vendor": (json.vendor) ? json.vendor : '',
            "Date": (json.date) ? moment(json.date).format('DD/MM/YYYY') : ''
        };
    });

    const headers = [
        "Date", "Activity", "Delivery Order", "Cargo Manifest", "Category",
        "Sloc", "Material Number", "Description", "Part Number/Serial Number",
        "Receipt Qty", "Issued Qty", "Stock of Hand", "Unit Of Measure", "Purchase Order", "Vendor", "Date"
    ];

    const worksheet = data.length
        ? xlsx.utils.json_to_sheet(data)
        : xlsx.utils.aoa_to_sheet([headers]);

    if (data.length) {
        worksheet['!cols'] = headers.map(key => {
            const maxLen = Math.max(
                key.length,
                ...data.map(row => (row[key] ? row[key].toString().length : 0))
            );
            return { wch: maxLen + 2 };
        });
    }

    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "Material Movement");

    const fileName = `Export Material Movement${material_number ? ` ${material_number}` : ''}.xlsx`;
    const filePath = path.join(process.cwd(), 'src/storage/exports', fileName);

    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' }));

    return filePath;
}

function getEmptyRequiredFields(obj, requiredFields) {
    return requiredFields.filter(field => {
        const value = obj[field];
        return value === undefined || value === null || value === '';
    });
}

const deleteMaterial = async (req) => {
    const {material_number} = req.params
    const transaction = await sequelize.transaction()

    try {
        const euMaterial = await models.EuMaterial.findOne({
            where: {source_type: 'excel', material_number: material_number},
        })

        if (euMaterial) {
            await models.EuPlant.destroy({
                where: {material_number: euMaterial.material_number},
                transaction,
                individualHooks: true,
                req,
                models,
            })

            await models.EuLocation.destroy({
                where: {material_number: euMaterial.material_number},
                transaction,
                individualHooks: true,
                req,
                models,
            })
            await models.EuMaterial.destroy({
                where: {source_type: 'excel', material_number: material_number},
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }
        await transaction.commit()

        return true
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

const cron = async(req) => {
    const compareToken = (req.params.token === crypto.createHash('md5').update('cron-material').digest('hex'))
    if (!compareToken) {
        return false
    }
    req.user = await models.User.findOne({
        where:{
            user_code:'123456'
        }
    })
    try{
        await getMaterialFromCronService.getMaterial(req)
        await getMaterialStockFromCronService.getMaterialStock(req)
        await getPurchaseOrderCronService.getPurchaseOrder(req)
        return true
    } catch (e){
        return false
    }
}

const exportMaterial = async (req) => {
    const euMaterial = await models.EuMaterial.findAll({
        include: [
            {
                model: models.MaterialGroup,
                as: "material_groups"
            },
            {
                model: models.ItemName,
                as: "item_name_detail"
            },
            {
                model: models.EuManufacturers,
                as: "eu_manufacturers",
            }
        ],
    });

    /* ===== FORMAT DATA ===== */
    const safe = (val) => (val === null || val === undefined ? '' : val);

    const parseEquipment = (equipment) => {
        if (!equipment) return '';

        try {
            if (typeof equipment === 'string') {
                const parsed = JSON.parse(equipment);
                return Array.isArray(parsed) ? parsed.join(', ') : parsed;
            }

            if (Array.isArray(equipment)) {
                return equipment.join(', ');
            }

            return equipment;
        } catch {
            return equipment;
        }
    };

    /* ===== SHEET 1: MATERIAL ===== */
    const materialData = euMaterial.map((item, index) => ({
        No: index + 1,

        "Material Number": safe(item.material_number),
        "Material Type": safe(item.material_type),
        "Material Group": safe(item.material_groups?.description),

        "UOM": safe(item.uom),

        "Short Description": safe(item.short_description),
        "Long Description": safe(item.long_description),

        "Source Type": safe(item.source_type),
        "Condition": safe(item.condition),

        "Item Name": safe(item.item_name_detail?.item_name),
        "Item Type": safe(item.item_type),

        "Critical Consideration": safe(item.critical_consideration),
        "Safety Consideration": safe(item.safety_consideration),

        "Batch Management": safe(item.batch_management),
        "Industry Sector": safe(item.industry_sector),

        "Equipment": parseEquipment(item.equipment),

        "Currency": safe(item.currency),
        "Estimated Price": safe(item.estimated_price),

        "Created At": safe(item.created_at),
        "Updated At": safe(item.updated_at)
    }));

    /* ===== SHEET 2: MANUFACTURE ===== */
    const manufactureData = [];

    euMaterial.forEach((item) => {
        const materialNumber = safe(item.material_number);

        if (Array.isArray(item.eu_manufacturers)) {
            item.eu_manufacturers.forEach((m) => {
                manufactureData.push({
                    "Material Number": materialNumber,
                    "MPN Number": safe(m.mpn_number),
                    "Manufacture": safe(m.manufacture_code),
                });
            });
        }
    });

    /* ===== CREATE WORKBOOK ===== */
    const workbook = xlsx.utils.book_new();

    // Sheet Material
    const worksheetMaterial = xlsx.utils.json_to_sheet(materialData);

    // Auto width
    worksheetMaterial['!cols'] = autoWidth(materialData);

    // Border
    applyBorder(worksheetMaterial);

    xlsx.utils.book_append_sheet(workbook, worksheetMaterial, "Material");

    // Sheet Manufacture
    const worksheetManufacture = xlsx.utils.json_to_sheet(manufactureData);

    // Auto width
    worksheetManufacture['!cols'] = autoWidth(manufactureData);

    // Border
    applyBorder(worksheetManufacture);

    xlsx.utils.book_append_sheet(workbook, worksheetManufacture, "Manufacture");

    /* ===== SAVE FILE ===== */
    const fileName = `Export Material.xlsx`;

    const filePath = path.join(
        process.cwd(),
        "src/storage/exports",
        fileName
    );

    fs.mkdirSync(path.dirname(filePath), { recursive: true });

    fs.writeFileSync(
        filePath,
        xlsx.write(workbook, { type: "buffer", bookType: "xlsx" })
    );

    return filePath;
};

const autoWidth = (data) => {
    const colWidths = [];

    data.forEach(row => {
        Object.keys(row).forEach((key, i) => {
            const value = row[key] ? row[key].toString() : "";
            colWidths[i] = Math.max(colWidths[i] || key.length, value.length);
        });
    });

    return colWidths.map(w => ({ wch: w + 2 })); // padding biar lega
};

const applyBorder = (ws) => {
    const range = xlsx.utils.decode_range(ws['!ref']);

    for (let R = range.s.r; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const cellAddress = xlsx.utils.encode_cell({ r: R, c: C });

            if (!ws[cellAddress]) continue;

            ws[cellAddress].s = {
                border: {
                    top: { style: "thin" },
                    bottom: { style: "thin" },
                    left: { style: "thin" },
                    right: { style: "thin" }
                }
            };
        }
    }
};

module.exports = {
    createOrUpdate,
    importCatalog,
    getECommerceDetail,
    getECommerce,
    update,
    getSohSafetyStock,
    exportUpdateStock,
    deleteMaterial,
    exportMaterialMovement,
    cron,
    exportMaterial
}