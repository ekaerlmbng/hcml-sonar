const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const generateCode = require("../../helpers/generateCode")
const xlsx = require("xlsx");
const path = require("path");
const fs = require("fs");

exports.get = async (req) => {
    const { material_number, valuation_class, valuation_type, stock_class } = req.query
    const whereClause = {}

    if (material_number) {
        whereClause.material_number = { [Op.iLike]: `%${material_number}%` }
    }

    if (valuation_class) {
        whereClause.valuation_class = { [Op.iLike]: `%${valuation_class}%` }
    }

    if (valuation_type) {
        whereClause.valuation_type = { [Op.iLike]: `%${valuation_type}%` }
    }

    if (stock_class) {
        whereClause.stock_class = { [Op.iLike]: `%${stock_class}%` }
    }


    const query = {
        where: whereClause,
        include:[
            {
                model:models.ValuationClass,
                as:"val_class_detail"
            }
        ]
    }

    return await pagination(models.EuValuation, query, req)
}

exports.exportValuation = async (req) => {
    const euValuation = await models.EuValuation.findAll({
        include:[
            {
                model:models.ValuationClass,
                as:"val_class_detail"
            }
        ]
    });

    /* ===== SAFE FUNCTION ===== */
    const safe = (val) => (val === null || val === undefined ? '' : val);

    /* ===== FORMAT DATA ===== */
    const data = euValuation.map((item, index) => ({
        No: index + 1,

        "Material Number": safe(item.material_number),
        "Valuation Area": safe(item.valuation_area),

        "Valuation Class": safe(item.valuation_class),
        "Valuation Class Description": safe(item.val_class_detail?.description),

        "Valuation Type": safe(item.valuation_type),
        "Valuation Category": safe(item.valuation_category),

        "Moving Price": safe(item.moving_price),
        "Stock Class": safe(item.stock_class),

        "Created At": safe(item.created_at),
        "Updated At": safe(item.updated_at)
    }));

    /* ===== CREATE WORKBOOK ===== */

    const workbook = xlsx.utils.book_new();

    const worksheet = xlsx.utils.json_to_sheet(data);

    xlsx.utils.book_append_sheet(workbook, worksheet, "Valuation");

    /* ===== AUTO WIDTH ===== */

    worksheet["!cols"] = [
        { wch: 5 },
        { wch: 18 },
        { wch: 15 },
        { wch: 15 },
        { wch: 30 },
        { wch: 15 },
        { wch: 18 },
        { wch: 15 },
        { wch: 15 },
        { wch: 20 },
        { wch: 20 }
    ];

    /* ===== SAVE FILE ===== */

    const fileName = `Export Valuation.xlsx`;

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
