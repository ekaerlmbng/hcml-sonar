const { sequelize } = require("../../config/database");
const models = require("../../models");
const { Op, ForeignKeyConstraintError } = require("sequelize");
const { generateAlphaNumericCode } = require("../../utils/generateCode");
const XLSX = require("xlsx");
const moment = require("moment");
const { uploadBinary } = require("../../utils/webhookSharepoint");

exports.create = async (req) => {
    const transaction = await sequelize.transaction();

    let uploadDocument = {}
    let uploadCat = {}
    const uploadedFields = ['photo']

    try {
        const payload = req.body;
        const user = req.user.user_code;

        const {
            mcr_code,
            item_type,
            uom,
            currency,
            estimated_price,
            source_estimated_price,
            critical_consideration,
            safety_consideration,
            inc,
            specification,
            request_objective,
            inspection_needed,
            mrp_assessment,
            stock_class,

            manufacturers,
            equipments,
        } = payload;

        /* =========================================================
           1️⃣ GENERATE MCR ITEM CODE
        ========================================================= */
        let mcr_item_code;
        let exists = true;

        while (exists) {
            mcr_item_code = `${mcr_code}-${generateAlphaNumericCode(7)}`;
            exists = await models.EmcrItem.findOne({
                where: { mcr_item_code },
                transaction,
            });
        }

        /* =========================================================
           2️⃣ HANDLE FILE UPLOAD (OPTIONAL)
        ========================================================= */
        uploadDocument = await uploadBinary(req, uploadedFields)
        uploadCat = await uploadBinary(req, uploadedFields)

        /* =========================================================
           3️⃣ CREATE EMCR ITEM (PARENT)
        ========================================================= */
        const emcrItem = await models.EmcrItem.create(
            {
                mcr_code,
                mcr_item_code,
                item_type,
                uom,
                currency,
                estimated_price,
                source_estimated_price,
                critical_consideration,
                safety_consideration,
                inc,
                specification,
                inspection_needed,
                request_objective,
                mrp_assessment,
                stock_class: stock_class ?? '',
                equipment: equipments ?? null,
                status: "draft",

                photo: uploadDocument.photo,

                cat_inc: inc,
                cat_uom: uom,
                cat_item_type: item_type,
                cat_critical_consideration: critical_consideration,
                cat_safety_consideration: safety_consideration,
                cat_equipment: equipments ?? null,
                cat_currency: currency,
                cat_estimated_price: estimated_price,
                cat_source_estimated_price: source_estimated_price,

                created_by: user,
                updated_by: user,
            },
            {
                transaction,
                auditContext: { req, models },
            }
        );

        /* =========================================================
           4️⃣ BULK CREATE MANUFACTURERS (OPTIONAL)
        ========================================================= */
        if (manufacturers) {
            await models.EmcrItemManufacturer.bulkCreate(
                manufacturers.map((m) => ({
                    mcr_item_code,
                    manufacture: m.manufacture,
                    manufacture_ref: m.manufacture_ref ?? null,
                    manufacture_part_number: m.manufacture_part_number ?? null,
                    valid_from: m.valid_from ?? null,
                    valid_to: m.valid_to ?? null,
                    notes: m.notes ?? null,
                    created_by: user,
                    updated_by: user,
                })),
                {
                    transaction,
                    individualHooks: true,
                    auditContext: { req, models },
                }
            );

            await models.CatEmcrItemManufacturer.bulkCreate(
                manufacturers.map((m) => ({
                    mcr_item_code: emcrItem.mcr_item_code,
                    manufacture: m.manufacture,
                    manufacture_ref: m.manufacture_ref ?? null,
                    manufacture_part_number: m.manufacture_part_number ?? null,
                    valid_from: m.valid_from ?? null,
                    valid_to: m.valid_to ?? null,
                    notes: m.notes ?? null,
                    created_by: req.user.user_code,
                    updated_by: req.user.user_code,
                })),
                {
                    transaction,
                    individualHooks: true,
                    auditContext: { req, models },
                }
            );
        }

        if (uploadDocument.photo.length > 0) {
            await models.CatEmcrItemAttachment.bulkCreate(
                uploadCat.photo.map((m) => ({
                    mcr_item_code,
                    filepath: m,
                    created_by: user,
                    updated_by: user,
                })),
                {
                    transaction,
                    individualHooks: true,
                    auditContext: { req, models },
                }
            );
        }
        await transaction.commit();
        return emcrItem;
    } catch (error) {
        await transaction.rollback();
        if (error.name === "SequelizeForeignKeyConstraintError") {
            const err = new Error("Invalid reference data");
            err.statusCode = 400;
            throw err;
        }
        throw new Error("Failed to create EMCR item:" + error.message);
    }
};

exports.update = async (req) => {
    const transaction = await sequelize.transaction();

    let uploadDocument = {}
    let uploadCat = {}
    const uploadedFields = ['photo']

    try {
        const user = req.user.user_code;
        const payload = req.body;

        const emcrItem = await models.EmcrItem.findOne({
            where: { id: req.params.id },
            transaction,
        });

        if (!emcrItem) {
            const err = new Error("EMCR item not found");
            err.statusCode = 404;
            throw err;
        }

        /* =========================================================
           1️⃣ HANDLE PHOTO BARU (MULTIPLE)
        ========================================================= */
        uploadDocument = await uploadBinary(req, uploadedFields)
        uploadCat = await uploadBinary(req, uploadedFields)

        const {
            mcr_code,
            item_type,
            uom,
            currency,
            estimated_price,
            source_estimated_price,
            critical_consideration,
            safety_consideration,
            inc,
            specification,
            request_objective,
            inspection_needed,
            mrp_assessment,
            stock_class,
            status,


            manufacturers,
            equipments,
            notes,
        } = payload;

        /* =========================================================
           2️⃣ UPDATE EMCR ITEM (PARENT)
        ========================================================= */
        await models.EmcrItem.update(
            {
                mcr_code,
                item_type,
                uom,
                currency,
                estimated_price,
                source_estimated_price,
                critical_consideration,
                safety_consideration,
                inc,
                specification,
                inspection_needed,
                request_objective,
                mrp_assessment,
                equipment: equipments ?? null,
                photo: uploadDocument.photo,
                status,
                stock_class,

                cat_item_type: item_type,
                cat_inc: inc,
                cat_uom: uom,
                cat_critical_consideration: critical_consideration,
                cat_safety_consideration: safety_consideration,
                cat_equipment: equipments ?? null,
                cat_currency: currency,
                cat_estimated_price: estimated_price,
                cat_source_estimated_price: source_estimated_price,
                updated_by: user,
            },
            {
                where: { id: emcrItem.id },
                transaction,
                auditContext: { req, models },
            }
        );

        /* =========================================================
           3️⃣ REPLACE MANUFACTURERS
        ========================================================= */
        await models.EmcrItemManufacturer.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });
        await models.CatEmcrItemManufacturer.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });
        if (manufacturers) {
            await models.EmcrItemManufacturer.bulkCreate(
                manufacturers.map((m) => ({
                    mcr_item_code: emcrItem.mcr_item_code,
                    manufacture: m.manufacture,
                    manufacture_ref: m.manufacture_ref ?? null,
                    manufacture_part_number: m.manufacture_part_number ?? null,
                    valid_from: m.valid_from ?? null,
                    valid_to: m.valid_to ?? null,
                    notes: m.notes ?? null,
                    created_by: user,
                    updated_by: user,
                })),
                {
                    transaction,
                    individualHooks: true,
                    auditContext: { req, models },
                }
            );

            await models.CatEmcrItemManufacturer.bulkCreate(
                manufacturers.map((m) => ({
                    mcr_item_code: emcrItem.mcr_item_code,
                    manufacture: m.manufacture,
                    manufacture_ref: m.manufacture_ref ?? null,
                    manufacture_part_number: m.manufacture_part_number ?? null,
                    valid_from: m.valid_from ?? null,
                    valid_to: m.valid_to ?? null,
                    notes: m.notes ?? null,
                    created_by: req.user.user_code,
                    updated_by: req.user.user_code,
                })),
                {
                    transaction,
                    individualHooks: true,
                    auditContext: { req, models },
                }
            );
        }

        const catAttachment = await models.CatEmcrItemAttachment.findAll({
            where: { mcr_item_code: emcrItem.mcr_item_code },
        })
        await models.CatEmcrItemAttachment.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });

        if (uploadDocument.photo.length > 0) {
            await models.CatEmcrItemAttachment.bulkCreate(
                uploadCat.photo.map((a) => ({
                    mcr_item_code: emcrItem.mcr_item_code,
                    filepath: a,
                    created_by: user,
                    updated_by: user,
                })),
                {
                    transaction,
                    individualHooks: true,
                    auditContext: { req, models },
                }
            );
        }

        await transaction.commit();

        req.params.id = emcrItem.id;
        return await detail(req)
    } catch (error) {
        await transaction.rollback();
        if (error.name === "SequelizeForeignKeyConstraintError") {
            const err = new Error("Invalid reference data");
            err.statusCode = 400;
            throw err;
        }
        throw new Error("Failed to update EMCR item: " + error.message);
    }
};

exports.delete = async (req) => {
    const transaction = await sequelize.transaction();

    const emcrItem = await models.EmcrItem.findOne({
        where: { id: req.params.id },
        include: [
            {
                model: models.EmcrItemNote,
                as: "notes_list",
            },
            {
                model: models.EmcrItemManufacturer,
                as: "manufacturers",
            },
            {
                model: models.EmcrItemAttachment,
                as: "attachments",
            },

            /* ================= CAT RELATIONS ================= */
            {
                model: models.CatEmcrItemManufacturer,
                as: "cat_manufacturers",
            },
            {
                model: models.CatEmcrItemLocation,
                as: "cat_locations",
            },
            {
                model: models.CatEmcrItemCharacteristicValue,
                as: "cat_item_value",
            },
            {
                model: models.CatEmcrItemPlant,
                as: "cat_plants",
            },
            {
                model: models.CatEmcrItemAttachment,
                as: "cat_attachments",
            },
            {
                model: models.CatEmcrItemKeyword,
                as: "cat_keywords",
            },
            {
                model: models.CatEmcrItemValuation,
                as: "cat_valuations",
            },
        ]
    });

    if (!emcrItem) {
        const err = new Error("EMCR item not found");
        err.statusCode = 404;
        throw err;
    }

    const catAttachment = emcrItem.cat_attachments.map(item => item.filepath);

    try {
        /* ======== DELETE MANUFACTURERS ======== */
        await models.EmcrItemManufacturer.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
            auditContext: { req, models },
        });

        await models.CatEmcrItemManufacturer.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
            auditContext: { req, models },
        });

        /* ======== DELETE ATTACHMENTS ======== */
        await models.EmcrItemAttachment.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
            auditContext: { req, models },
        });

        await models.CatEmcrItemAttachment.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
            auditContext: { req, models },
        });

        /* ======== DELETE NOTES ======== */
        await models.EmcrItemNote.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
            auditContext: { req, models },
        });

        /* ======== DELETE CAT RELATIONS ======== */
        if (emcrItem.status !== 'catalogued' && emcrItem.status !== 'sap' && emcrItem.status !== 'duplicated') {
            await models.CatEmcrItemLocation.destroy({
                where: { mcr_item_code: emcrItem.mcr_item_code },
                transaction,
                auditContext: { req, models },
            });

            await models.CatEmcrItemCharacteristicValue.destroy({
                where: { mcr_item_code: emcrItem.mcr_item_code },
                transaction,
                auditContext: { req, models },
            });

            await models.CatEmcrItemPlant.destroy({
                where: { mcr_item_code: emcrItem.mcr_item_code },
                transaction,
                auditContext: { req, models },
            });

            await models.CatEmcrItemKeyword.destroy({
                where: { mcr_item_code: emcrItem.mcr_item_code },
                transaction,
                auditContext: { req, models },
            });

            await models.CatEmcrItemValuation.destroy({
                where: { mcr_item_code: emcrItem.mcr_item_code },
                transaction,
                auditContext: { req, models },
            });
        }

        /* ======== DELETE EMCR ITEM (PARENT) ======== */
        const deleted = await models.EmcrItem.destroy({
            where: { id: req.params.id },
            transaction,
            auditContext: { req, models },
        });

        if (!deleted) {
            const err = new Error("Failed to delete EMCR item");
            err.statusCode = 404;
            throw err;
        }

        await transaction.commit();

        return true;
    } catch (error) {
        await transaction.rollback();
        if (
            error instanceof ForeignKeyConstraintError ||
            error.name === "SequelizeForeignKeyConstraintError" ||
            error.parent?.code === "ER_ROW_IS_REFERENCED_2" ||
            error.parent?.code === "23503"
        ) {
            const err = new Error(
                "This record cannot be deleted because it is still referenced by other records."
            );
            err.statusCode = 400;
            throw err;
        }
        throw new Error("Failed to delete EMCR item: " + error.message);
    }
};

exports.importFromExcel = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        if (!req.file) {
            const err = new Error("Excel file is required");
            err.statusCode = 400;
            throw err;
        }

        const emcr = await models.Emcr.findOne({
            where: { id: req.params.id },
        })

        if (!emcr) {
            const err = new Error("EMCR item not found");
            err.statusCode = 404;
            throw err;
        }

        const workbook = XLSX.read(req.file.buffer, { type: "buffer" });

        const itemsSheet = XLSX.utils.sheet_to_json(workbook.Sheets["ITEMS"]);
        const equipmentSheet = XLSX.utils.sheet_to_json(workbook.Sheets["EQUIPMENT"]);
        const manufactureSheet = XLSX.utils.sheet_to_json(workbook.Sheets["MANUFACTURE"]);

        /* =============================== EQUIPMENTS =============================== */
        const equipmentMap = equipmentSheet.reduce((acc, row) => {
            const key = row["Key"];

            if (!key) return acc;

            if (!acc[key]) {
                acc[key] = [];
            }

            acc[key].push(row["Equipment"]);

            return acc;
        }, {});

        /* =============================== ITEMS =============================== */
        const keyToItemCode = {};

        const emcrItems = itemsSheet.map(row => {
            const mcrItemCode = `${emcr.mcr_code}-${generateAlphaNumericCode(7)}`;

            if (row["Key"]) {
                keyToItemCode[row["Key"]] = mcrItemCode;
            }
            const mrpRaw = row["MRP Assessment"] ?? "";

            const mrpArray = mrpRaw
                .split(", ")
                .map(item => item.trim())
                .filter(item => item !== "");

            const mrpOptions = [
                "Unplanned usage",
                "Long lead time (>180 days) / scarce item",
                "Unavailability impacts HSE",
                "Unavailability impact to Production Stopper / LPO",
                "Fast moving item  (4x last year/ 3x last 6 month or / 2x in two different month)"
            ];

            const mrpNumbers = mrpArray.map(value =>
                mrpOptions.indexOf(value) + 1
            ).filter(num => num > 0);

            const mrpNumbersString = mrpNumbers.map(String);
            const incCode = row["Class Reference"]?.split(" -")[0];

            const requiredFields = [
                "Stock Class",
                "Unit of Measure",
                "Estimated Price",
                "Critical Consideration",
                "Safety Consideration",
                "Specification",
                "Inspection Needed",
                "Class Reference"
            ];

            requiredFields.forEach(field => {
                if (!row[field]) {
                    const err = new Error(`${field} is required in ${row["Key"]}`);
                    err.statusCode = 400;
                    throw err;
                }
            });

            return {
                mcr_code: emcr.mcr_code,
                mcr_item_code: mcrItemCode,
                material_number: row["Material Number"],
                item_type: row["Item Type"],
                uom: row["Unit of Measure"],
                currency: row["Currency"],
                estimated_price: row["Estimated Price"],
                source_estimated_price: row["Source Estimated Price"],
                critical_consideration: row["Critical Consideration"],
                safety_consideration: row["Safety Consideration"],
                inc: incCode,
                specification: row["Specification"],
                inspection_needed: row["Inspection Needed"],
                request_objective: row["Request Objective"],
                mrp_assessment: mrpNumbersString,
                stock_class: row["Stock Class"] ?? null,
                photo: [],
                equipment: equipmentMap[row["Key"]] || [],
                status: "draft",
                cat_inc: incCode,
                cat_uom: row["Unit of Measure"],
                cat_equipment: equipmentMap[row["Key"]] || [],
                cat_critical_consideration: row["Critical Consideration"],
                cat_safety_consideration: row["Safety Consideration"],
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
                cat_item_type: row["Item Type"],
                cat_currency: row["Currency"],
                cat_estimated_price: row["Estimated Price"],
                cat_source_estimated_price: row["Source Estimated Price"],
            };
        });

        await models.EmcrItem.bulkCreate(emcrItems, {
            transaction,
            individualHooks: true,
        });


        /* =============================== MANUFACTURERS =============================== */
        const manufacturers = manufactureSheet
            .map(row => {
                const mcrItemCode = keyToItemCode[row["Key"]];

                // kalau Key tidak ketemu, skip
                if (!mcrItemCode) return null;

                const now = new Date();
                const validTo = new Date(now); // clone date
                validTo.setFullYear(9999);

                return {
                    mcr_item_code: mcrItemCode,
                    manufacture: row["Manufacture"],
                    manufacture_ref: row["Manufacture Ref"],
                    manufacture_part_number: row["Manufacture Part Number"],
                    valid_from: formatDate(now),
                    valid_to: formatDate(validTo),
                    created_by: req.user.user_code,
                    updated_by: req.user.user_code,
                };
            })
            .filter(Boolean);

        await models.EmcrItemManufacturer.bulkCreate(manufacturers, {
            transaction,
            individualHooks: true,
        });

        /* =============================== CAT MANUFACTURERS =============================== */
        const catManufacturers = manufacturers.map(m => ({
            mcr_item_code: m.mcr_item_code,
            manufacture: m.manufacture,
            manufacture_ref: m.manufacture_ref ?? null,
            manufacture_part_number: m.manufacture_part_number ?? null,
            valid_from: m.valid_from,
            valid_to: m.valid_to,
            notes: m.notes ?? null,
            created_by: req.user.user_code,
            updated_by: req.user.user_code,
        }));

        await models.CatEmcrItemManufacturer.bulkCreate(catManufacturers, {
            transaction,
            individualHooks: true,
        });

        await transaction.commit();
        return {
            items: emcrItems.length,
            manufacturers: manufacturers.length,
        };
    } catch (error) {
        await transaction.rollback();

        let message = error.message;

        if (error.parent?.constraint) {
            const match = error.parent?.detail?.match(/\((.*?)\)=\((.*?)\)/);
            const column = match?.[1];
            let value = match?.[2];

            if (error.parent.constraint !== "emcr_item_manufacturers_manufacture_fkey") {
                value = value?.replace(/^\./, "");
            }

            switch (error.parent.constraint) {
                case "emcr_items_cat_inc_fkey":
                    message = `Class '${value}' does not exist`;
                    break;

                case "emcr_items_cat_uom_fkey":
                    message = `UOM '${value}' does not exist`;
                    break;

                case "emcr_item_manufacturers_manufacture_fkey":
                    message = `Manufacture '${value}' does not exist`;
                    break;

                default:
                    message = `${column} '${value}' is invalid`;
            }
        }

        throw new Error(`Failed to import EMCR Item: ${message}`);
    }
};

const detail = async (req) => {
    const emcrItem = await models.EmcrItem.findOne({
        where: { id: req.params.id },
        include: [
            {
                model: models.Emcr,
                as: "emcr",
            },
            /* ================= BASIC ================= */
            {
                model: models.ItemName,
                as: "item_name_detail",
            },
            {
                model: models.Uom,
                as: "uom_detail",
            },
            {
                model: models.EmcrItemNote,
                as: "notes_list",
                separate: true,
                order: [["id", "ASC"]],
                include: [
                    {
                        model: models.User,
                        as: "users",
                        attributes: ["name", "email"],
                    }
                ]
            },
            {
                model: models.EmcrItemManufacturer,
                as: "manufacturers",
                separate: true,
                order: [["id", "ASC"]],
            },
            {
                model: models.EmcrItemAttachment,
                as: "attachments",
                separate: true,
                order: [["id", "ASC"]],
            },

            /* ================= CAT RELATIONS ================= */
            {
                model: models.ItemName,
                as: "cat_item_name_detail",
            },
            {
                model: models.MaterialType,
                as: "cat_material_type_detail",
            },
            {
                model: models.MaterialGroup,
                as: "cat_material_group_detail",
            },
            {
                model: models.Uom,
                as: "cat_uom_detail",
            },
            {
                model: models.CatEmcrItemManufacturer,
                as: "cat_manufacturers",
                separate: true,
                order: [["id", "ASC"]],
                include: [
                    {
                        model: models.Manufactur,
                        as: "manufacture_detail",
                    },
                ],
            },
            {
                model: models.CatEmcrItemLocation,
                as: "cat_locations",
                separate: true,
                order: [["id", "ASC"]],
            },
            {
                model: models.CatEmcrItemCharacteristicValue,
                as: "cat_item_value",
                separate: true,
                order: [["id", "ASC"]],
                include: [
                    {
                        model: models.CharacteristicItemName,
                        as: "characteristic_item_name",
                        include: [
                            {
                                model: models.Characteristic,
                                as: "char"
                            }
                        ]
                    },
                    {
                        model: models.CharacteristicItemNameValue,
                        as: "char_item_value",
                    },
                ],
            },
            {
                model: models.CatEmcrItemPlant,
                as: "cat_plants",
                separate: true,
                order: [["id", "ASC"]],
                include: [
                    {
                        model: models.Plant,
                        as: "plant_detail",
                    },
                    {
                        model: models.ProfitCenter,
                        as: "profit_center_detail",
                    },
                    {
                        model: models.PurchasingGroup,
                        as: "purchasing_group_detail",
                    },
                    {
                        model: models.MrpType,
                        as: "mrp_type_detail",
                    },
                ],
            },
            {
                model: models.CatEmcrItemAttachment,
                as: "cat_attachments",
                separate: true,
                order: [["id", "ASC"]],
            },
            {
                model: models.CatEmcrItemKeyword,
                as: "cat_keywords",
                separate: true,
                order: [["id", "ASC"]],
            },
            {
                model: models.CatEmcrItemValuation,
                as: "cat_valuations",
                separate: true,
                order: [["id", "ASC"]],
                include: [
                    {
                        model: models.Plant,
                        as: "valuation_area_detail",
                    },
                    {
                        model: models.ValuationClass,
                        as: "val_class_detail",
                    },
                ],
            },
        ],
    });

    if (!emcrItem) {
        const err = new Error("EMCR Item Not Found");
        err.statusCode = 404;
        throw err;
    }
    return emcrItem;
}

exports.detail = detail;

exports.updateNotes = async (req) => {
    let transaction = await sequelize.transaction();

    try {
        const { notes } = req.body;
        const emcrItem = await models.EmcrItem.findOne({
            where: { id: req.params.id },
            transaction,
        });

        if (!emcrItem) {
            const err = new Error("EMCR Item not found");
            err.statusCode = 404;
            throw err;
        }

        await models.EmcrItemNote.destroy(
            {
                where: { mcr_item_code: emcrItem.mcr_item_code },
            }, {
            transaction,
            req,
            models,
        });

        let mapped = []
        if (notes.length > 0) {
            const now = moment().toDate();

            mapped = notes.map(item => ({
                mcr_item_code: emcrItem.mcr_item_code,
                notes: item,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
                created_at: now,
                updated_at: now,
            }));

            await models.EmcrItemNote.bulkCreate(mapped, {
                transaction,
                req,
                models,
            });
        }

        await transaction.commit();
        return mapped.length > 0 ? mapped : null;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
}

const formatDate = (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0'); // bulan 0-11
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};