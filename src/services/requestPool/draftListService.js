const { Op, ForeignKeyConstraintError } = require("sequelize");
const models = require("../../models");
const pagination = require("../../utils/pagination");
const { sequelize } = require("../../config/database")
const { generateAlphaNumericCode } = require("../../utils/generateCode");
const { uploadBinary } = require("../../utils/webhookSharepoint");

exports.listDraft = async (req) => {
    const { mcr_number, subject, request_type, start_date, end_date, request_for } = req.query;

    const whereClause = {
        status: "draft", // 🔑 wajib
        created_by: req.user.user_code,
        [Op.and]: [],
    };

    if (mcr_number) {
        whereClause[Op.and].push({
            mcr_number: { [Op.iLike]: `%${mcr_number}%` },
        });
    }

    if (subject) {
        whereClause[Op.and].push({
            subject: { [Op.iLike]: `%${subject}%` },
        });
    }

    if (request_type) {
        whereClause[Op.and].push({
            request_type: { [Op.iLike]: `%${request_type}%` },
        });
    }

    if (request_for) {
        whereClause[Op.and].push({
            request_for: { [Op.iLike]: `%${request_for}%` },
        });
    }

    if (start_date && end_date) {
        whereClause[Op.and].push({
            created_at: {
                [Op.between]: [start_date, end_date],
            },
        });
    } else if (start_date) {
        whereClause[Op.and].push({
            created_at: {
                [Op.gte]: start_date,
            },
        });
    } else if (end_date) {
        whereClause[Op.and].push({
            created_at: {
                [Op.lte]: end_date,
            },
        });
    }

    if (whereClause[Op.and].length === 0) {
        delete whereClause[Op.and];
    }

    return pagination(
        models.Emcr,
        {
            where: whereClause,
            order: [["created_at", "DESC"]],
            include: [
                {
                    as: "request_for_detail",
                    model: models.User,
                    attributes: ['user_code', 'name']
                }
            ]
        },
        req
    );
};

exports.create = async (req) => {
    const transaction = await sequelize.transaction();
    let uploadDocument = {}
    const uploadedFields = ['document', 'estimated_price_document']

    try {
        const payload = req.body;
        let mcr_code;
        let exists = true;

        while (exists) {
            mcr_code = `MCR${generateAlphaNumericCode(7)}`;
            exists = await models.Emcr.findOne({
                where: { mcr_code },
                transaction,
            });
        }

        uploadDocument = await uploadBinary(req, uploadedFields)

        const result = await models.Emcr.create(
            {
                mcr_code,
                subject: payload.subject,
                request_type: payload.request_type,
                request_for: payload.request_for,
                cc_person: payload.cc_person,
                departement: payload.departement,
                document: uploadDocument.document,
                estimated_price_document: uploadDocument.estimated_price_document,
                status: "draft",
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            {
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return result;

    } catch (error) {
        await transaction.rollback();
        if (error.name === "SequelizeForeignKeyConstraintError") {
            const err = new Error("Invalid reference data");
            err.statusCode = 400;
            throw err;
        }
        throw new Error("Failed to create draft list");
    }
};

exports.detail = async (req) => {
    const result = await models.Emcr.findOne({
        where: {
            id: req.params.id,
            status: "draft",
        },
        include: [
            {
                as: "emcr_items",
                model: models.EmcrItem,
                order: [["id", "ASC"]],
                include: [
                    {
                        model: models.EmcrItemNote,
                        as: "notes_list",
                        separate: true,
                        order: [["id", "ASC"]],
                        include: [
                            {
                                model: models.User,
                                as: "users",
                                attributes: ["name", "email"]
                            }
                        ]
                    },
                ]
            },
            {
                as: "request_for_detail",
                model: models.User,
                attributes: ['user_code', 'name']
            }
        ]
    });

    if (!result) {
        const err = new Error("Draft List not found or already processed");
        err.statusCode = 404;
        throw err;
    }

    return result;
}

exports.update = async (req) => {
    const transaction = await sequelize.transaction();
    let uploadDocument = {}
    const uploadedFields = ['document', 'estimated_price_document']

    try {
        const existing = await models.Emcr.findOne({
            where: {
                id: req.params.id,
                status: "draft",
            },
            transaction,
        });

        if (!existing) {
            const err = new Error("Draft List not found or already processed");
            err.statusCode = 404;
            throw err;
        }

        uploadDocument = await uploadBinary(req, uploadedFields)

        await models.Emcr.update(
            {
                subject: req.body.subject,
                request_type: req.body.request_type,
                request_for: req.body.request_for,
                cc_person: req.body.cc_person,
                departement: req.body.departement,
                document: uploadDocument.document,
                estimated_price_document: uploadDocument.estimated_price_document,
                updated_by: req.user.user_code,
            },
            {
                where: { id: req.params.id },
                transaction,
                individualHooks: true,
                auditContext: { req, models },
            }
        );

        await transaction.commit();

        return true;
    } catch (error) {
        await transaction.rollback();
        if (error.name === "SequelizeForeignKeyConstraintError") {
            const err = new Error("Invalid reference data");
            err.statusCode = 400;
            throw err;
        }
        throw new Error("Failed to update draft list");
    }
};

exports.delete = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const existing = await models.Emcr.findOne({
            where: {
                id: req.params.id,
                status: "draft",
            },
            transaction,
        });

        if (!existing) {
            const err = new Error("Draft List not found or already processed");
            err.statusCode = 404;
            throw err;
        }

        //Delete Emcr Item Manufacture
        await models.EmcrItemManufacturer.destroy({
            where: {
                mcr_item_code: {
                    [Op.like]: `%${existing.mcr_code}%`
                }
            },
            transaction,
            individualHooks: true,
            auditContext: { req, models },
        });

        //Delete Cat Emcr Item Manufacture
        await models.CatEmcrItemManufacturer.destroy({
            where: {
                mcr_item_code: {
                    [Op.like]: `%${existing.mcr_code}%`
                }
            },
            transaction,
            individualHooks: true,
            auditContext: { req, models },
        });

        //Delete Cat Emcr Item Attachment
        const attachments = await models.CatEmcrItemAttachment.findAll({
            where: {
                mcr_item_code: {
                    [Op.like]: `%${existing.mcr_code}%`
                }
            },
            transaction
        });

        const filePaths = attachments.map(att => JSON.parse(att.filepath));

        await models.CatEmcrItemAttachment.destroy({
            where: {
                mcr_item_code: {
                    [Op.like]: `%${existing.mcr_code}%`
                }
            },
            transaction,
            individualHooks: true,
            auditContext: { req, models },
        });

        // Delete Emcr Item
        await models.EmcrItem.destroy({
            where: { mcr_code: existing.mcr_code },
            transaction,
            individualHooks: true,
            auditContext: { req, models },
        });

        // Delete DB Emcr
        const result = await models.Emcr.destroy({
            where: { id: req.params.id },
            transaction,
            individualHooks: true,
            auditContext: { req, models },
        });

        await transaction.commit();

        return result;
    } catch (error) {
        await transaction.rollback();
        if (
            error instanceof ForeignKeyConstraintError ||
            error.name === "SequelizeForeignKeyConstraintError" ||
            error.parent?.code === "ER_ROW_IS_REFERENCED_2" ||
            error.parent?.code === "23503"
        ) {
            const err = new Error("This record cannot be deleted because it is still referenced by other records.");
            err.statusCode = 404;
            throw err;
        }
        throw new Error("Failed to delete draft record");
    }
};

exports.send = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const existing = await models.Emcr.findOne({
            where: {
                id: req.params.id,
                status: "draft",
            },
            transaction,
        });

        if (!existing) {
            const err = new Error("Draft List not found or already processed");
            err.statusCode = 404;
            throw err;
        }

        const [, updated] = await models.Emcr.update(
            {
                status: "processed",
                updated_by: req.user.user_code,
            },
            {
                where: { id: req.params.id },
                transaction,
                individualHooks: true,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return updated;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};