const { sequelize } = require("../../config/database");
const models = require("../../models");
const { Op } = require("sequelize");
const { poTextGenerate, shortTextGenerate, longDescriptionGenerate } = require("./shortPoTextService");
const { detail } = require("./userFormService")
const path = require("path");
const fs = require("fs");
const characteristicItemNameService = require("../dictionary/characteristicItemNameService");
const otherDB = require("../../utils/otherDB");
const moment = require("moment/moment");
const ExcelJS = require("exceljs");
const { uploadBinary } = require("../../utils/webhookSharepoint");

exports.update = async (req) => {
    let transaction = await sequelize.transaction();

    let uploadDocument = {}
    const uploadedFields = ['cat_attachments']

    try {
        const emcrItem = await models.EmcrItem.findOne({
            where: { mcr_item_code: req.params.mcr_item_code },
            include: [{
                model: models.CatEmcrItemAttachment,
                as: "cat_attachments"
            }]
        });

        if (!emcrItem) {
            const err = new Error("MCR Item not found");
            err.statusCode = 404;
            throw err;
        }

        /* =========================================================
           1️⃣ HANDLE DOCUMENT BARU (MULTIPLE)
        ========================================================= */
        if (req.files.cat_attachments) {
            uploadDocument = await uploadBinary(req, uploadedFields)
        }

        /* ===================== MANUFACTURER ===================== */
        await models.CatEmcrItemManufacturer.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });
        if (req.body.cat_manufacturers) {
            const today = new Date();

            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, "0");
            const day = String(today.getDate()).padStart(2, "0");

            const validFrom = `${year}-${month}-${day}`;
            const validTo = `9999-${month}-${day}`;

            await models.CatEmcrItemManufacturer.bulkCreate(
                req.body.cat_manufacturers.map((m) => ({
                    mcr_item_code: emcrItem.mcr_item_code,
                    manufacture: m.manufacture,
                    manufacture_ref: m.manufacture_ref ?? null,
                    manufacture_part_number: m.manufacture_part_number ?? null,
                    valid_from: validFrom,
                    valid_to: validTo,
                    spn: m.manufacture_part_number?.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() ?? null,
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

        /* ===================== LOCATION ===================== */
        await models.CatEmcrItemLocation.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });
        await models.CatEmcrItemLocation.bulkCreate(
            req.body.cat_location.map((l) => ({
                mcr_item_code: emcrItem.mcr_item_code,
                plant_location: `${l.plant}-${l.location}`,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            })),
            {
                transaction,
                individualHooks: true,
                auditContext: { req, models },
            }
        );



        /* ===================== CHARACTERISTIC ===================== */
        await models.CatEmcrItemCharacteristicValue.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });
        let charValue = []

        for (let char_value of req.body.cat_characteristic_value) {
            req.params.code = char_value.cinv_code
            const checkValue = await characteristicItemNameService.detailValue(req)

            if (checkValue) {
                if (char_value.abbreviation && checkValue.abbreviation !== char_value.abbreviation) {
                    await characteristicItemNameService.updateAbbrev(req, {
                        abbreviation: char_value.abbreviation,
                        id: checkValue.id
                    });
                }
                charValue.push({
                    cin_code: char_value.cin_code,
                    cinv_code: checkValue.cinv_code,
                    view: char_value.view,
                    is_multiple: char_value.is_multiple,
                    kimap: char_value.kimap,
                })
            } else {
                if (char_value.cinv_code) {
                    req.body.cin_code = char_value.cin_code
                    req.body.characteristic_value = char_value.cinv_code?.toUpperCase() || null
                    req.body.abbreviation = char_value.abbreviation?.toUpperCase() || null
                    req.body.approved = char_value.approved
                    const createCharValue = await characteristicItemNameService.createValue(req)
                    char_value.cinv_code = createCharValue.cinv_code
                }
                charValue.push(char_value)
            }
        }

        await models.CatEmcrItemCharacteristicValue.bulkCreate(
            charValue.map((cv) => ({
                mcr_item_code: emcrItem.mcr_item_code,
                cin_code: cv.cin_code,
                cinv_code: cv.cinv_code ?? null,
                view: cv.view,
                is_multiple: cv.is_multiple,
                kimap: cv.kimap,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            })),
            {
                transaction,
                individualHooks: true,
                auditContext: { req, models },
            }
        );

        /* ===================== PLANT ===================== */
        await models.CatEmcrItemPlant.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });
        await models.CatEmcrItemPlant.bulkCreate(
            req.body.cat_plants.map((p) => ({
                mcr_item_code: emcrItem.mcr_item_code,
                plant: p.plant,
                profit_center: p.profit_center,
                pur_group: p.pur_group,
                mrp_type: p.mrp_type,
                reorder_point: p.reorder_point,
                max_stock: p.max_stock,
                forecast_model: p.forecast_model,
                hitorical_period: p.hitorical_period,
                lot_size: p.lot_size,
                mrp_controller: p.mrp_controller,
                planned_delivery: p.planned_delivery,
                gr_time: p.gr_time,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            })),
            {
                transaction,
                individualHooks: true,
                auditContext: { req, models },
            }
        );

        /* ===================== ATTACHMENT ===================== */
        await models.CatEmcrItemAttachment.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });

        if (req.files?.cat_attachments) {
            await models.CatEmcrItemAttachment.bulkCreate(
                uploadDocument.cat_attachments.map((a) => ({
                    mcr_item_code: emcrItem.mcr_item_code,
                    filepath: a,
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

        /* ===================== KEYWORD ===================== */
        await models.CatEmcrItemKeyword.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });
        if (req.body.cat_keywords) {
            await models.CatEmcrItemKeyword.bulkCreate(
                req.body.cat_keywords.map((k) => ({
                    mcr_item_code: emcrItem.mcr_item_code,
                    keyword: k.keyword,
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

        /* ===================== VALUATION ===================== */
        await models.CatEmcrItemValuation.destroy({
            where: { mcr_item_code: emcrItem.mcr_item_code },
            transaction,
        });
        if (req.body.cat_material_type === 'HCML') {
            if (req.body.cat_valuations) {
                await models.CatEmcrItemValuation.bulkCreate(
                    req.body.cat_valuations.map((v) => ({
                        mcr_item_code: emcrItem.mcr_item_code,
                        valuation_area: v.valuation_area,
                        valuation_class: v.valuation_class,
                        valuation_type: v.valuation_type,
                        valuation_category: v.valuation_category,
                        moving_price: v.moving_price,
                        stock_class: v.stock_class,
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
        }


        await transaction.commit();

        transaction = await sequelize.transaction();
        let now = '';
        if (emcrItem.status === 'draft') {
            now = new Date();
        } else if (emcrItem.status === 'catalogued' || emcrItem.status === 'cancelled' || emcrItem.status === 'sap') {
            now = new Date(emcrItem.catalouger_at);
        }

        /* ===================== UPDATE MASTER ===================== */
        await models.EmcrItem.update(
            {
                cat_inc: req.body.cat_inc,
                cat_item_type: req.body.cat_item_type,
                cat_material_group: req.body.cat_material_group,
                cat_uom: req.body.cat_uom,
                cat_old_material_number: req.body.cat_old_material_number ?? null,
                cat_critical_consideration: req.body.cat_critical_consideration,
                cat_safety_consideration: req.body.cat_safety_consideration,
                cat_batch_management: req.body.cat_batch_management,
                cat_industry_sector: req.body.cat_industry_sector,
                cat_material_type: req.body.cat_material_type,
                cat_equipment: req.body.cat_equipment ?? null,
                cat_history_period: req.body.cat_history_period,
                cat_currency: req.body.cat_currency,
                cat_estimated_price: req.body.cat_estimated_price,
                catalouger_at: now,
                catalogued_by: req.user.user_code,
                status: "catalogued",
                updated_by: req.user.user_code,
            },
            {
                where: { mcr_item_code: emcrItem.mcr_item_code },
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();

        transaction = await sequelize.transaction();
        const shortDescription = await shortTextGenerate(req.params.mcr_item_code, "mcr")
        const poTextVertical = await poTextGenerate(req.params.mcr_item_code, "mcr")
        const poTextHorizontal = await longDescriptionGenerate(req.params.mcr_item_code, "mcr")

        await models.EmcrItem.update(
            {
                cat_po_vertical: poTextVertical,
                cat_po_horizontal: poTextHorizontal,
                cat_short_description: shortDescription,
            },
            {
                where: { mcr_item_code: emcrItem.mcr_item_code },
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();

        req.params.id = emcrItem.id;

        const catAttachment = emcrItem.cat_attachments.map(item => item.filepath);

        return await detail(req)
    } catch (error) {
        await transaction.rollback();
        if (error.name === "SequelizeForeignKeyConstraintError") {
            const err = new Error("Invalid reference data");
            err.statusCode = 400;
            throw err;
        }
        throw new Error("Failed to update Material Number EMCR item: " + error.message);
    }
};

async function cloneData(req, key) {
    let transaction = await sequelize.transaction()
    req.params.id = key
    const emcrItem = await detail(req)
    try {
        const euMaterialData = {
            material_number: emcrItem.material_number,
            inc: emcrItem.cat_inc,
            item_type: emcrItem.cat_item_type,
            material_group: emcrItem.cat_material_group,
            material_type: emcrItem.cat_material_type,
            uom: emcrItem.cat_uom,
            old_material_number: emcrItem.cat_old_material_number,
            critical_consideration: emcrItem.cat_critical_consideration,
            safety_consideration: emcrItem.cat_safety_consideration,
            batch_management: emcrItem.cat_batch_management,
            industry_sector: emcrItem.cat_industry_sector,
            short_description: emcrItem.cat_short_description,
            po_vertical: emcrItem.cat_po_vertical,
            long_description: emcrItem.cat_po_horizontal,
            equipment: emcrItem.cat_equipment,
            currency: emcrItem.cat_currency,
            estimated_price: emcrItem.cat_estimated_price,
            source_type: 'mcr',
            condition: 'new',
            created_by: emcrItem.created_by,
            updated_by: emcrItem.updated_by,
        }

        await models.EuMaterial.upsert(
            euMaterialData,
            { transaction, req, models }
        )

        await transaction.commit()

        transaction = await sequelize.transaction()

        if (emcrItem.cat_attachments) {
            await models.EuMaterialImage.destroy({
                where: { material_number: emcrItem.material_number },
                transaction,
            });
            const mapped = emcrItem.cat_attachments.map(item => ({
                material_number: emcrItem.material_number,
                image: item.filepath,
            }));

            await models.EuMaterialImage.bulkCreate(mapped, {
                transaction,
                req,
                models,
            });
        }

        if (emcrItem.cat_item_value) {
            await models.EuCharacteristicValue.destroy({
                where: { material_number: emcrItem.material_number },
                transaction,
            });
            const mapped = emcrItem.cat_item_value.map(item => ({
                material_number: emcrItem.material_number,
                cin_code: item.cin_code,
                cinv_code: item.cinv_code,
                view: item.view,
                is_multiple: item.is_multiple,
            }));

            await models.EuCharacteristicValue.bulkCreate(mapped, {
                transaction,
                req,
                models,
            });
        }

        if (emcrItem.cat_keywords) {
            await models.EuKeyword.destroy({
                where: { material_number: emcrItem.material_number },
                transaction,
            });
            const mapped = emcrItem.cat_keywords.map(item => ({
                material_number: emcrItem.material_number,
                keyword: item.keyword,
                created_by: item.created_by,
                updated_by: item.updated_by,
            }));

            await models.EuKeyword.bulkCreate(mapped, {
                transaction,
                req,
                models,
            });
        }

        if (emcrItem.cat_locations) {
            await models.EuLocation.destroy({
                where: { material_number: emcrItem.material_number },
                transaction,
            });
            const mapped = emcrItem.cat_locations.map(item => ({
                eu_location_code: `${emcrItem.material_number}-${item.plant_location}`,
                material_number: emcrItem.material_number,
                plant_location: item.plant_location,
                soh: 0,
                created_by: item.created_by,
                updated_by: item.updated_by,
            }));

            await models.EuLocation.bulkCreate(mapped, {
                transaction,
                req,
                models,
            });
        }

        if (emcrItem.cat_manufacturers) {
            await models.EuManufacturers.destroy({
                where: { material_number: emcrItem.material_number },
                transaction,
            });
            const mapped = emcrItem.cat_manufacturers.map(item => ({
                material_number: emcrItem.material_number,
                mpn_number: item.mpn_number,
                manufacture_code: item.manufacture,
                manufacture_ref: item.manufacture_ref ?? '',
                manufacture_part_number: item.manufacture_part_number ?? '',
                spn: item.spn ?? null,
                valid_from: item.valid_from ?? null,
                valid_to: item.valid_to ?? null,
                created_by: item.created_by,
                updated_by: item.updated_by,
            }));

            await models.EuManufacturers.bulkCreate(mapped, {
                transaction,
                req,
                models,
            });
        }

        if (emcrItem.cat_plants) {
            await models.EuPlant.destroy({
                where: { material_number: emcrItem.material_number },
                transaction,
            });
            const mapped = emcrItem.cat_plants.map(item => ({
                material_number: emcrItem.material_number,
                eu_plant_code: `${emcrItem.material_number}-${item.plant}`,
                plant: item.plant,
                profit_center: item.profit_center,
                pur_group: item.pur_group,
                mrp_type: item.mrp_type,
                reorder_point: item.reorder_point,
                max_stock: item.max_stock,
                forecast_model: item.forecast_model,
                hitorical_period: item.hitorical_period,
                lot_size: item.lot_size,
                mrp_controller: item.mrp_controller,
                gr_time: item.gr_time,
                planned_delivery: item.planned_delivery,
                created_by: item.created_by,
                updated_by: item.updated_by,
            }));

            await models.EuPlant.bulkCreate(mapped, {
                transaction,
                req,
                models,
            });
        }

        if (emcrItem.cat_valuations) {
            await models.EuValuation.destroy({
                where: { material_number: emcrItem.material_number },
                transaction,
            });
            const mapped = emcrItem.cat_valuations.map(item => ({
                material_number: emcrItem.material_number,
                valuation_area: item.valuation_area,
                valuation_class: item.valuation_class,
                valuation_type: item.valuation_type,
                valuation_category: item.valuation_category,
                moving_price: item.moving_price,
                stock_class: item.stock_class,
            }));

            await models.EuValuation.bulkCreate(mapped, {
                transaction,
                req,
                models,
            });
        }

        await models.EuMcr.destroy({
            where: { material_number: emcrItem.material_number },
            transaction,
        });

        await models.EuMcr.create(
            {
                material_number: emcrItem.material_number,
                mcr_number: emcrItem.emcr.mcr_number,
            }, {
            transaction,
            req,
            models,
        });

        await transaction.commit();
        return true;
    } catch (e) {
        await transaction.rollback();
        let message = e.message;

        if (e.errors && Array.isArray(e.errors)) {
            message = e.errors
                .map(err => `${err.path}: ${err.message}`)
                .join(", ");
        }

        throw new Error("Failed to Clone EMCR item: " + message);
    }

}

exports.cloneData = cloneData;

exports.updateMaterialNumber = async (req) => {
    const transaction = await sequelize.transaction()
    try {
        const emcrItem = await models.EmcrItem.findOne({
            where: { mcr_item_code: req.params.mcr_item_code },
            transaction,
        });
        await models.EmcrItem.update(
            {
                material_number: req.body.material_number,
                status: req.body.status || "catalogued",
                updated_by: req.user.user_code,
            },
            {
                where: { mcr_item_code: emcrItem.mcr_item_code },
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return true;
    } catch (e) {
        await transaction.rollback();
        throw e
    }
}

exports.updateMpnNumber = async (req) => {
    const transaction = await sequelize.transaction()
    try {
        await models.CatEmcrItemManufacturer.update(
            {
                mpn_number: req.body.mpn_number,
                updated_by: req.user.user_code,
            },
            {
                where: { id: req.params.id },
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return true;
    } catch (e) {
        await transaction.rollback();
        throw e
    }
}

exports.nextApproval = async (req) => {
    const { mcr_number } = req.params
    const mcr = await models.Emcr.findOne({
        where: { mcr_number },
        include: [
            {
                model: models.User,
                as: "request_for_detail",
            },
        ]
    })
    if (!mcr) {
        throw new Error("MCR not found")
    }
    let userMcr = {}

    // Role Requestor
    userMcr.requestor = []
    const created_by = await models.User.findOne({
        where: { user_code: mcr.created_by },
        attributes: ['name', 'email', 'user_code']
    })
    created_by.setDataValue('request_for', mcr.request_for)
    userMcr.requestor.push(created_by)

    const checkDelegation = await getDelegation(created_by.user_code, mcr)
    if (checkDelegation.length > 0) {
        for (let i of checkDelegation) {
            userMcr.requestor.push(i)
        }
    }

    // Role Head of Department
    const requested_for = await models.User.findOne({
        where: { user_code: mcr.request_for },
        attributes: ['name', 'email', 'user_code', 'supervisor']
    })
    let userHCML = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "employee_id"=$1`, process.env.DB_PMD, [requested_for.user_code])
    userMcr.head = []
    if (userHCML) {
        const approverEmail = userHCML[0].level_1_email.split('; ')
        for (let i of approverEmail) {
            const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [i])
            if (getUserfromPostitionPMD) {
                const supervisorPMD = {
                    name: getUserfromPostitionPMD[0].name,
                    email: getUserfromPostitionPMD[0].email,
                    user_code: getUserfromPostitionPMD[0].id,
                    requested_for: mcr.requested_for,
                }
                userMcr.head.push(supervisorPMD)

                const checkDelegation = await getDelegation(getUserfromPostitionPMD[0].id, mcr)
                if (checkDelegation.length > 0) {
                    for (let i of checkDelegation) {
                        userMcr.head.push(i)
                    }
                }
            }
        }
    }

    //VP
    if (mcr.request_type === "Urgent") {
        userHCML = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "employee_id"=$1`, process.env.DB_PMD, [requested_for.user_code])
        userMcr.vp = []
        if (userHCML) {
            const approverEmail = (userHCML[0].level_3 === '80000000') ? userHCML[0].level_2_email.split('; ') : userHCML[0].level_3_email.split('; ')
            for (let i of approverEmail) {
                const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [i])
                if (getUserfromPostitionPMD) {
                    const supervisorPMD = {
                        name: getUserfromPostitionPMD[0].name,
                        email: getUserfromPostitionPMD[0].email,
                        user_code: getUserfromPostitionPMD[0].id,
                        requested_for: mcr.requested_for,
                    }
                    userMcr.vp.push(supervisorPMD)

                    const checkDelegation = await getDelegation(getUserfromPostitionPMD[0].id, mcr)
                    if (checkDelegation.length > 0) {
                        for (let i of checkDelegation) {
                            userMcr.vp.push(i)
                        }
                    }
                }
            }
        }
    }

    // Role Cataloguer
    userMcr['cataloguer'] = []
    const cataloguer = await models.User.findAll({
        attributes: ['name', 'email', 'user_code'],
        include: [
            {
                model: models.Role,
                as: "roles",
                attributes: [],
                where: { "role_code": "cataloguer" },
                through: { attributes: [] },
            },
        ],
    })

    userMcr['cataloguer'].push(cataloguer)

    return userMcr
}

exports.updateStatus = async (req) => {
    const transaction = await sequelize.transaction()
    try {
        await models.EmcrItem.update(
            {
                status: req.body.status,
                updated_by: req.user.user_code,
            },
            {
                where: { id: req.params.id },
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return true;
    } catch (e) {
        await transaction.rollback();
        throw e
    }
}

const getDelegation = async (id, order) => {
    const userDelegation = []
    const userHCML = await otherDB.getOtherDB(`SELECT *
                                               FROM public.employee_view
                                               WHERE "id" = $1`, process.env.DB_PMD, [id])
    if (userHCML) {
        const delegation = await otherDB.getOtherDB(`SELECT *
                                                     FROM public.authority
                                                     WHERE "id" = $1
                                                       AND ("startDate" <= to_timestamp($2 / 1000) AND
                                                            "endDate" >=
                                                            to_timestamp($3 / 1000))`, process.env.DB_PMD, [userHCML[0].positionId, moment.now(), moment.now()])
        if (delegation) {
            for (let i of delegation) {
                const user = await models.User.findOne({
                    where: { user_code: i.delegationId },
                    attributes: ['name', 'email', 'user_code']
                })
                if (user) {
                    user.setDataValue('ordered_for', order.ordered_for)
                    userDelegation.push(user)
                }
            }
        }
    }
    return userDelegation
}

exports.exportKPIApproval = async (req) => {
    const roles = await models.Role.findAll()
    const roleMap = {};
    roles.forEach(r => {
        roleMap[r.role_code] = r.role_name;
    });

    const safe = (val) => val ?? "";

    const mcrData = await models.Emcr.findAll({
        include: [
            {
                model: models.TransactionLog,
                as: "transaction_logs",
                where: { log_type: 'approval_action' },
                include: [
                    {
                        model: models.User,
                        as: "users"
                    }
                ]
            }
        ]
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("KPI Lead Time");

    sheet.columns = [
        { header: "No", key: "no", width: 8 },
        { header: "MCR Number", key: "mcr_number", width: 20 },
        { header: "Subject", key: "subject", width: 30 },
        { header: "Request Type", key: "request_type", width: 15 },
        { header: "Result", key: "result", width: 12 },
        { header: "Message", key: "message", width: 35 },
        { header: "Executed By", key: "executed_by", width: 20 },
        { header: "Approved Role", key: "role_status", width: 40 },
        { header: "Created MCR", key: "created_mcr", width: 20 },
        { header: "Executed At", key: "log_time", width: 20 },
        { header: "Lead Time (Hours)", key: "lead_time", width: 18 }
    ];

    let no = 1;
    let currentRow = 2;

    mcrData.forEach(mcr => {

        const startRow = currentRow;

        const start = new Date(mcr.created_at);

        mcr.transaction_logs.forEach(log => {

            const end = new Date(log.created_at);
            const leadTimeHours = (end - start) / (1000 * 60 * 60);
            const data = parseJSON(log.data);

            sheet.addRow({
                no: no,
                mcr_number: safe(mcr.mcr_number),
                subject: safe(mcr.subject),
                request_type: safe(mcr.request_type),
                result: safe(log.result),
                message: safe(log.message),
                executed_by: safe(log.users?.name),
                role_status: safe(roleMap[data?.status_role]),
                created_mcr: start,
                log_time: end,
                lead_time: leadTimeHours.toFixed(2)
            });

            currentRow++;

        });

        const endRow = currentRow - 1;

        /* MERGE CELL PER MCR */

        if (endRow > startRow) {

            sheet.mergeCells(`A${startRow}:A${endRow}`);
            sheet.mergeCells(`B${startRow}:B${endRow}`);
            sheet.mergeCells(`C${startRow}:C${endRow}`);
            sheet.mergeCells(`D${startRow}:D${endRow}`);
            sheet.mergeCells(`I${startRow}:I${endRow}`);

        }

        no++;

    });

    /* HEADER STYLE */

    sheet.getRow(1).eachCell(cell => {

        cell.font = { bold: true };

        cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFD9E1F2" }
        };

        cell.alignment = {
            vertical: "middle",
            horizontal: "center"
        };

    });

    /* BORDER */

    sheet.eachRow(row => {
        row.eachCell(cell => {

            cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" }
            };

            cell.alignment = {
                vertical: "middle",
                horizontal: "center"
            };

        });
    });

    sheet.views = [{ state: "frozen", ySplit: 1 }];

    const fileName = "MCR KPI Approval.xlsx";

    const filePath = path.join(
        process.cwd(),
        "../../../src/storage/exports",
        fileName
    );

    fs.mkdirSync(path.dirname(filePath), { recursive: true });

    await workbook.xlsx.writeFile(filePath);

    return filePath;
};

exports.exportKPICataloguer = async (req) => {
    const safe = (val) => val ?? "";

    const mcrData = await models.Emcr.findAll({
        include: [
            {
                model: models.EmcrItem,
                as: "emcr_items",
                where: { catalogued_by: { [Op.ne]: null } },
                required: true,
                include: [
                    {
                        model: models.User,
                        as: "catalogued_by_name",
                        attributes: ["name"]
                    }
                ]
            }
        ]
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("KPI Cataloguer");

    sheet.columns = [
        { header: "No", key: "no", width: 8 },
        { header: "MCR Number", key: "mcr_number", width: 20 },
        { header: "Subject", key: "subject", width: 30 },
        { header: "Request Type", key: "request_type", width: 15 },
        { header: "Item Code", key: "item_code", width: 25 },
        { header: "INC", key: "inc", width: 15 },
        { header: "Item Type", key: "item_type", width: 12 },
        { header: "Created EMCR", key: "created_mcr", width: 22 },
        { header: "Catalogued At", key: "catalogued_at", width: 22 },
        { header: "Catalogued By", key: "catalogued_by", width: 22 },
        { header: "Lead Time (Hours)", key: "lead_time", width: 18 }
    ];

    let no = 1;
    let currentRow = 2;

    mcrData.forEach(mcr => {

        const startRow = currentRow;
        const start = new Date(mcr.created_at);

        mcr.emcr_items.forEach(item => {

            if (!item.catalouger_at) return;

            const end = new Date(item.catalouger_at);

            const leadTimeHours = (end - start) / (1000 * 60 * 60);

            sheet.addRow({
                no: no,
                mcr_number: safe(mcr.mcr_number),
                subject: safe(mcr.subject),
                request_type: safe(mcr.request_type),
                item_code: safe(item.mcr_item_code),
                inc: safe(item.inc),
                item_type: safe(item.item_type),
                created_mcr: start,
                catalogued_at: end,
                catalogued_by: item.catalogued_by_name.name,
                lead_time: leadTimeHours.toFixed(2)
            });

            currentRow++;

        });

        const endRow = currentRow - 1;

        /* MERGE CELL PER MCR */

        if (endRow > startRow) {

            sheet.mergeCells(`A${startRow}:A${endRow}`);
            sheet.mergeCells(`B${startRow}:B${endRow}`);
            sheet.mergeCells(`C${startRow}:C${endRow}`);
            sheet.mergeCells(`D${startRow}:D${endRow}`);
            sheet.mergeCells(`H${startRow}:H${endRow}`);

        }

        no++;

    });

    /* HEADER STYLE */

    sheet.getRow(1).eachCell(cell => {

        cell.font = { bold: true };

        cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFD9E1F2" }
        };

        cell.alignment = {
            vertical: "middle",
            horizontal: "center"
        };

    });

    /* BORDER + ALIGNMENT */

    sheet.eachRow(row => {
        row.eachCell(cell => {

            cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" }
            };

            cell.alignment = {
                vertical: "middle",
                horizontal: "center"
            };

        });
    });

    sheet.views = [{ state: "frozen", ySplit: 1 }];

    const fileName = "MCR KPI Cataloguer.xlsx";

    const filePath = path.join(
        process.cwd(),
        "../../../src/storage/exports",
        fileName
    );

    fs.mkdirSync(path.dirname(filePath), { recursive: true });

    await workbook.xlsx.writeFile(filePath);

    return filePath;
};

const parseJSON = (val) => {
    try {
        if (typeof val === "string") {
            return JSON.parse(val);
        }
        return val || {};
    } catch {
        return {};
    }
};