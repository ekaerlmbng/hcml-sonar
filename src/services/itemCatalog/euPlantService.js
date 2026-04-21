const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const generateCode = require("../../helpers/generateCode")
const xlsx = require("xlsx");
const path = require("path");
const fs = require("fs");

exports.get = async (req) => {
    const { eu_plant_code, material_number, plant, safety_stock, mrp_type } = req.query
    const whereClause = {}

    if (eu_plant_code) {
        whereClause.eu_plant_code = { [Op.iLike]: `%${eu_plant_code}%` }
    }

    if (material_number) {
        whereClause.material_number = { [Op.iLike]: `%${material_number}%` }
    }

    if (plant) {
        whereClause.plant = { [Op.iLike]: `%${plant}%` }
    }

    if (safety_stock) {
        whereClause.safety_stock = { [Op.iLike]: `%${safety_stock}%` }
    }

    if (mrp_type) {
        whereClause.safety_stock = { [Op.iLike]: `%${mrp_type}%` }
    }

    const query = {
        where: whereClause,
    }

    return await pagination(models.EuPlant, query, req)
}

exports.createOrUpdate = async (req) => {
    const { eu_plant_code, material_number, plant, safety_stock, mrp_type, valuation_type } = req.body

    let newEuPlantCode
    let existEuPlant

    if(!eu_plant_code){
        do {
            newEuPlantCode = `EP${generateCode.getCode()}`
            existEuPlant = await models.EuPlant.findOne({
                where: { eu_plant_code:newEuPlantCode },
            })
        } while (existEuPlant)
    }

    const transaction = await sequelize.transaction()
    try {
        const [euPlant, created] = await models.EuPlant.upsert(
            {
                eu_plant_code: (!eu_plant_code) ? newEuPlantCode : eu_plant_code,
                material_number: material_number,
                plant: plant,
                safety_stock: (safety_stock) ? Number(safety_stock) : 0,
                mrp_type: mrp_type,
                valuation_type: valuation_type,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return euPlant
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.exportPlant = async (req) => {
    const euPlant = await models.EuPlant.findAll({
        include: [
            {
                model: models.PurchasingGroup,
                as: "purchasing_group"
            },
        ],
    });

    /* ===== SAFE FUNCTION ===== */
    const safe = (val) => (val === null || val === undefined ? '' : val);

    /* ===== FORMAT DATA ===== */

    const data = euPlant.map((item, index) => ({
        No: index + 1,

        "EU Plant Code": safe(item.eu_plant_code),
        "Material Number": safe(item.material_number),
        "Plant": safe(item.plant),

        "Safety Stock": safe(item.safety_stock),
        "MRP Type": safe(item.mrp_type),

        "Valuation Type": safe(item.valuation_type),
        "Profit Center": safe(item.profit_center),

        "Purchasing Group": safe(item.purchasing_group?.purchasing_group),
        "Purchasing Group Description": safe(item.purchasing_group?.purchasing_group_description),

        "Reorder Point": safe(item.reorder_point),
        "Max Stock": safe(item.max_stock),

        "Forecast Model": safe(item.forecast_model),
        "Historical Period": safe(item.hitorical_period),

        "Lot Size": safe(item.lot_size),
        "MRP Controller": safe(item.mrp_controller),

        "Planned Delivery": safe(item.planned_delivery),
        "GR Time": safe(item.gr_time),

        "Created At": safe(item.created_at),
        "Updated At": safe(item.updated_at)
    }));

    /* ===== CREATE WORKBOOK ===== */

    const workbook = xlsx.utils.book_new();

    const worksheet = xlsx.utils.json_to_sheet(data);

    xlsx.utils.book_append_sheet(workbook, worksheet, "EU Plant");

    /* ===== AUTO WIDTH (BIAR RAPI) ===== */

    worksheet["!cols"] = [
        { wch: 5 },
        { wch: 20 },
        { wch: 18 },
        { wch: 10 },
        { wch: 12 },
        { wch: 10 },
        { wch: 15 },
        { wch: 15 },
        { wch: 25 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
    ];

    /* ===== SAVE FILE ===== */

    const fileName = `Export EU Plant.xlsx`;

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
}
