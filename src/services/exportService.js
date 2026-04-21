const models = require("../models")
const ExcelJS = require("exceljs");
const fs = require("fs");
const path = require("path");

const exportMasterData = async (req) => {
    const safe = (val) => (val === null || val === undefined ? "" : val);

    /* ==============================
       GET DATA
    ============================== */

    const materialGroup = await models.MaterialGroup.findAll();
    const uom = await models.Uom.findAll();
    const itemName = await models.ItemName.findAll();
    const manufacture = await models.Manufactur.findAll();
    const purchasingGroup = await models.PurchasingGroup.findAll();
    const valuationClass = await models.ValuationClass.findAll();
    const plantLocation = await models.PlantLocation.findAll();

    const characteristicItemName = await models.CharacteristicItemName.findAll({
        include: [
            {
                model: models.Characteristic,
                as: "char"
            },
            {
                model: models.ItemName,
                as: "item_name_detail"
            }
        ]
    });

    const characteristicValue = await models.CharacteristicItemNameValue.findAll();

    /* ==============================
       FORMAT DATA
    ============================== */

    const materialGroupData = materialGroup.map((item, i) => ({
        No: i + 1,
        Code: safe(item.code),
        Description: safe(item.description)
    }));

    const uomData = uom.map((item, i) => ({
        No: i + 1,
        Code: safe(item.code),
        Description: safe(item.description)
    }));

    const itemNameData = itemName.map((item, i) => ({
        No: i + 1,
        INC: safe(item.inc),
        "Item Name": safe(item.item_name)
    }));

    const manufactureData = manufacture.map((item, i) => ({
        No: i + 1,
        "Manufacture Code": safe(item.manufacture_code),
        "Manufacture Name": safe(item.manufacture_name)
    }));

    const purchasingGroupData = purchasingGroup.map((item, i) => ({
        No: i + 1,
        "Purchasing Group": safe(item.purchasing_group),
        Description: safe(item.purchasing_group_description)
    }));

    const valuationClassData = valuationClass.map((item, i) => ({
        No: i + 1,
        Code: safe(item.code),
        Description: safe(item.description)
    }));

    const plantLocationData = plantLocation.map((item, i) => ({
        No: i + 1,
        "Plant Location": safe(item.plant_location),
        Plant: safe(item.plant),
        Location: safe(item.location),
        "Location Description": safe(item.location_description)
    }));

    const characteristicItemNameData = characteristicItemName.filter(item => item.item_name_detail)
        .map((item, i) => ({
            No: i + 1,
            Code: safe(item.code),
            INC: safe(item.inc),
            "Item Name": safe(item.item_name_detail?.item_name),
            "Characteristic Code": safe(item.characteristic_code),
            Characteristic: safe(item.char?.characteristic)
        }));

    const characteristicValueData = characteristicValue.map((item, i) => ({
        No: i + 1,
        "CINV Code": safe(item.cinv_code),
        "Characteristic Value": safe(item.characteristic_value)
    }));

    /* ======================
       CREATE WORKBOOK
    ====================== */

    const workbook = new ExcelJS.Workbook();

    const addSheet = (name, data) => {

        const sheet = workbook.addWorksheet(name);

        const headers = Object.keys(data[0] || {});

        /* SET COLUMN */

        sheet.columns = headers.map(header => ({
            header: header,
            key: header,
            width: header.length + 10
        }));

        /* ADD ROW */

        data.forEach(row => sheet.addRow(row));

        /* HEADER STYLE */

        sheet.getRow(1).eachCell(cell => {

            cell.font = { bold: true };

            cell.alignment = {
                vertical: "middle",
                horizontal: "center"
            };

            cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FFD9E1F2" }
            };

            cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" }
            };

        });

        /* BORDER ALL CELL */

        sheet.eachRow((row) => {

            row.eachCell((cell) => {

                cell.border = {
                    top: { style: "thin" },
                    left: { style: "thin" },
                    bottom: { style: "thin" },
                    right: { style: "thin" }
                };

            });

        });

        /* AUTO WIDTH */

        sheet.columns.forEach(column => {

            let maxLength = 10;

            column.eachCell({ includeEmpty: true }, cell => {

                const length = cell.value ? cell.value.toString().length : 10;

                if (length > maxLength) {
                    maxLength = length;
                }

            });

            column.width = maxLength + 5;

        });

        /* FREEZE HEADER */

        sheet.views = [
            { state: "frozen", ySplit: 1 }
        ];
    };


    /* ======================
       ADD SHEETS
    ====================== */

    addSheet("Material Group", materialGroupData);
    addSheet("UOM", uomData);
    addSheet("Item Name", itemNameData);
    addSheet("Manufacture", manufactureData);
    addSheet("Purchasing Group", purchasingGroupData);
    addSheet("Valuation Class", valuationClassData);
    addSheet("Plant Location", plantLocationData);
    addSheet("Characteristic Item", characteristicItemNameData);
    addSheet("Characteristic Value", characteristicValueData);


    /* ======================
       SAVE FILE
    ====================== */

    const fileName = "Export Master Data.xlsx";

    const filePath = path.join(
        process.cwd(),
        "../../../src/storage/exports",
        fileName
    );

    fs.mkdirSync(path.dirname(filePath), { recursive: true });

    await workbook.xlsx.writeFile(filePath);

    return filePath;
};

module.exports = {
    exportMasterData
};
