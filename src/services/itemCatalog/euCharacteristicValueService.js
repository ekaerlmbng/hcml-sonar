const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const xlsx = require("xlsx");
const path = require("path");
const fs = require("fs");

exports.get = async (req) => {
    const { material_number, cin_code, cinv_code } = req.query
    const whereClause = {}

    if (material_number) {
        whereClause.material_number = { [Op.iLike]: `%${material_number}%` }
    }

    if (cin_code) {
        whereClause.cin_code = { [Op.iLike]: `%${cin_code}%` }
    }

    if (cinv_code) {
        whereClause.cinv_code = { [Op.iLike]: `%${cinv_code}%` }
    }

    const query = {
        where: whereClause,
        include:[
            {
                model: models.CharacteristicItemName,
                as:"characteristic_item_name",
                include:[
                    {
                        model: models.Characteristic,
                        as:"char"
                    },
                ]
            },
            {
                model: models.CharacteristicItemNameValue,
                as:"char_item_value"
            }
        ]
    }

    return await pagination(models.EuCharacteristicValue, query, req)
}

exports.exportChar = async (req) => {
    const euCharacteristic = await models.EuCharacteristicValue.findAll({
        include:[
            {
                model: models.CharacteristicItemName,
                as:"characteristic_item_name",
                include:[
                    {
                        model: models.Characteristic,
                        as:"char"
                    },
                ]
            },
            {
                model: models.CharacteristicItemNameValue,
                as:"char_item_value"
            }
        ]
    });

    /* ===== SAFE FUNCTION ===== */
    const safe = (val) => (val === null || val === undefined ? '' : val);

    /* ===== FORMAT DATA ===== */
    const data = euCharacteristic.map((item, index) => ({
        No: index + 1,
        "Material Number": safe(item.material_number),
        "Characteristic Name": safe(item.characteristic_item_name?.char?.characteristic),
        "Characteristic Value": safe(item.char_item_value?.characteristic_value),
        "Created At": safe(item.created_at),
        "Updated At": safe(item.updated_at)
    }));

    /* ===== CREATE WORKBOOK ===== */

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(data);

    xlsx.utils.book_append_sheet(workbook, worksheet, "Characteristic");

    /* ===== AUTO WIDTH ===== */

    worksheet["!cols"] = [
        { wch: 5 },
        { wch: 18 },
        { wch: 30 },
        { wch: 35 },
        { wch: 20 },
        { wch: 35 },
        { wch: 25 },
        { wch: 15 },
        { wch: 10 },
        { wch: 10 },
        { wch: 10 },
        { wch: 20 },
        { wch: 20 }
    ];

    /* ===== SAVE FILE ===== */

    const fileName = `Export Characteristic.xlsx`;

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
