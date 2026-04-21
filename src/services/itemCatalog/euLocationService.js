const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const xlsx = require("xlsx");
const path = require("path");
const fs = require("fs");

exports.get = async (req) => {
    const { material_number, plant_location, eu_location_code, soh } = req.query
    const whereClause = {}

    if (material_number) {
        whereClause.material_number = { [Op.iLike]: `%${material_number}%` }
    }

    if (eu_location_code) {
        whereClause.eu_location_code = { [Op.iLike]: `%${eu_location_code}%` }
    }

    if (plant_location) {
        whereClause.plant_location = { [Op.iLike]: `%${plant_location}%` }
    }

    if (soh) {
        whereClause.soh = { [Op.iLike]: `%${soh}%` }
    }

    const query = {
        where: whereClause,
        include:[
            {
                model: models.PlantLocation,
                as:"plant_locations"
            }
        ]
    }

    return await pagination(models.EuLocation, query, req)
}

exports.createOrUpdate = async (req) => {
    const {
        eu_location_code,
        material_number,
        plant_location,
        soh,
        soh_sap,
        storage_bin
    } = req.body

    const transaction = await sequelize.transaction()
    try {
        const checkSohPending = await models.EuLocation.findOne({
            where: {eu_location_code: eu_location_code}
        })
        const sohPending = checkSohPending ? checkSohPending.soh_pending : 0;
        
        const [euLocation, created] = await models.EuLocation.upsert(
            {
                eu_location_code: eu_location_code,
                material_number: material_number,
                plant_location: plant_location,
                soh: soh ? Number(soh) : ((soh === 0) ? Number(soh) : Number(soh_sap - sohPending)),
                soh_sap: Number(soh_sap),
                storage_bin: storage_bin
            },
            { transaction, req, models }
        )

        await transaction.commit()
        return euLocation
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.reducePendingStock = async (req) => {
    const {
        eu_location_code,
        soh_pending
    } = req.body

    await models.EuLocation.decrement('soh_pending', {
        by: soh_pending,
        where: { eu_location_code: eu_location_code }
    })

    return true;
}

exports.exportLocation = async (req) => {
    const euLocation = await models.EuLocation.findAll({
        include: [
            {
                model: models.PlantLocation,
                as: "plant_locations"
            }
        ]
    });

    /* ===== SAFE FUNCTION ===== */
    const safe = (val) => (val === null || val === undefined ? '' : val);

    /* ===== FORMAT DATA ===== */
    const data = euLocation.map((item, index) => ({
        No: index + 1,

        "EU Location Code": safe(item.eu_location_code),
        "Material Number": safe(item.material_number),

        "Plant": safe(item.plant_locations?.plant),
        "Location": safe(item.plant_locations?.location),
        "Location Description": safe(item.plant_locations?.location_description),

        "SOH": safe(item.soh),

        "Storage Bin": safe(item.storage_bin),

        "Created At": safe(item.created_at),
        "Updated At": safe(item.updated_at)
    }));

    /* ===== CREATE WORKBOOK ===== */

    const workbook = xlsx.utils.book_new();

    const worksheet = xlsx.utils.json_to_sheet(data);

    xlsx.utils.book_append_sheet(workbook, worksheet, "Location");

    /* ===== AUTO WIDTH ===== */

    worksheet["!cols"] = [
        { wch: 5 },
        { wch: 25 },
        { wch: 18 },
        { wch: 15 },
        { wch: 10 },
        { wch: 10 },
        { wch: 25 },
        { wch: 20 },
        { wch: 10 },
        { wch: 10 },
        { wch: 12 },
        { wch: 15 },
        { wch: 20 },
        { wch: 20 }
    ];

    /* ===== SAVE FILE ===== */

    const fileName = `Export Location.xlsx`;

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
