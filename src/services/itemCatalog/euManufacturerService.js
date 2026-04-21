const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const xlsx = require("xlsx");
const path = require("path");
const fs = require("fs");

exports.get = async (req) => {
    const { material_number, manufacture_ref, manufacture_name } = req.query
    const whereClause = {}
    let where_manufacturer = false
    let mpn_numbers = []

    if (material_number) {
        whereClause.material_number = { [Op.iLike]: `%${material_number}%` }
    }

    if(manufacture_ref){
        whereClause.manufacture_ref = { [Op.iLike]: `%${manufacture_ref}%` }
    }

    if (manufacture_name) {
        const manufacture = await models.Manufactur.findAll({
            where: {
                manufacture_name: { [Op.iLike]: `%${manufacture_name}%` },
            },
        })

        const manufacture_codes = manufacture.map(
            (mc) => mc.manufacture_code,
        )

        if (!manufacture) {
            return {
                total_items: 0,
                total_pages: 0,
                current_pages: 1,
                per_pages: 10,
                data: [],
            }
        }

        const eu_manufacturers = await models.EuManufacturers.findAll({
            where: {
                manufacture_code: {[Op.in]:manufacture_codes},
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

        if (mpn_numbers.length > 0) {
            const eu_manufacturer_numbers = eu_manufacturers.map(
                (eu) => eu.mpn_number
            )
            mpn_numbers = mpn_numbers.filter((mpn_number) =>
                eu_manufacturer_numbers.includes(mpn_number)
            )
        } else {
            eu_manufacturers.map((eu_manufacturer) => {
                mpn_numbers.push(eu_manufacturer.mpn_number)
            })
        }
        where_manufacturer = true
    }

    if(where_manufacturer) {
        whereClause.mpn_number = {[Op.in]:mpn_numbers}
    }

    const query = {
        where: whereClause,
        include:[
            {
                model: models.Manufactur,
                as: 'manufactures',
            }
        ]
    }
    return await pagination(models.EuManufacturers, query, req)
}

exports.createOrUpdate = async (req) => {
    const {
        mpn_number,
        material_number,
        manufacture_code,
        manufacture_ref
    } = req.body

    const transaction = await sequelize.transaction()
    try {
        const [euManufacturer, created] = await models.EuManufacturers.upsert(
            {
                mpn_number: mpn_number.slice(-9),
                material_number: material_number.slice(-9),
                manufacture_code: manufacture_code,
                manufacture_ref: manufacture_ref,
                created_by:req.user.user_code,
                updated_by:req.user.user_code
            },
            { transaction, req, models }
        )

        await transaction.commit()
        return euManufacturer
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.exportManufacturer = async (req) => {
    const euManufacturer = await models.EuManufacturers.findAll({
        include: [
            {
                model: models.Manufactur,
                as: "manufactures"
            },
        ],
    });

    /* ===== SAFE FUNCTION ===== */
    const safe = (val) => (val === null || val === undefined ? '' : val);

    /* ===== FORMAT DATA ===== */
    const data = euManufacturer.map((item, index) => ({
        No: index + 1,

        "Material Number": safe(item.material_number),

        "MPN Number": safe(item.mpn_number),

        "Manufacture Code": safe(item.manufacture_code),
        "Manufacture Name": safe(item.manufactures?.manufacture_name),

        "Manufacture Ref": safe(item.manufacture_ref),
        "Manufacture Part Number": safe(item.manufacture_part_number),

        "Valid From": safe(item.valid_from),
        "Valid To": safe(item.valid_to),

        "Created At": safe(item.created_at),
        "Updated At": safe(item.updated_at)
    }));

    /* ===== CREATE WORKBOOK ===== */

    const workbook = xlsx.utils.book_new();

    const worksheet = xlsx.utils.json_to_sheet(data);

    xlsx.utils.book_append_sheet(workbook, worksheet, "Manufacturer");

    /* ===== AUTO WIDTH ===== */

    worksheet["!cols"] = [
        { wch: 5 },
        { wch: 18 },
        { wch: 18 },
        { wch: 15 },
        { wch: 20 },
        { wch: 35 },
        { wch: 20 },
        { wch: 25 },
        { wch: 15 },
        { wch: 15 },
        { wch: 12 },
        { wch: 12 },
        { wch: 20 },
        { wch: 20 }
    ];

    /* ===== SAVE FILE ===== */

    const fileName = `Export Manufacturer.xlsx`;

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
