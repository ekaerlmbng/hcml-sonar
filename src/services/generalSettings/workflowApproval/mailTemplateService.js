const { Op, where } = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")

exports.getMailTemplatePagination = async (req) => {
    const {
        mail_template_code,
        source_type,
        source,
        subject,
        type,
        template,
        created_by,
        updated_by,
    } = req.query
    const whereClause = {}

    if (mail_template_code) {
        whereClause.mail_template_code = mail_template_code
    }

    if (source_type) {
        whereClause.source_type = { [Op.iLike]: `%${source_type}%` }
    }

    if (source) {
        whereClause.source = { [Op.iLike]: `%${source}%` }
    }

    if (subject) {
        whereClause.subject = { [Op.iLike]: `%${subject}%` }
    }

    if (type) {
        whereClause.type = { [Op.iLike]: `%${type}%` }
    }

    if (template) {
        whereClause.template = { [Op.iLike]: `%${template}%` }
    }

    if (created_by) {
        whereClause.created_by = created_by
    }

    if (updated_by) {
        whereClause.updated_by = updated_by
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.MailTemplate, query, req)

    return data
}

exports.getMailTemplate = async () => {
    return await models.MailTemplate.findAll()
}

function generateUniqueMailTemplateCode() {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    let randomString = ""

    for (let i = 0; i < 7; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length)
        randomString += characters[randomIndex]
    }
    return `MT${randomString}`
}

exports.createMailTemplate = async (req) => {
    const { source_type, source, subject, type, template } = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        let mail_template_code
        let existingMailTemplateCode
        do {
            mail_template_code = generateUniqueMailTemplateCode()
            existingMailTemplateCode = await models.MailTemplate.findOne({
                where: { mail_template_code },
            })
        } while (existingMailTemplateCode)
        // Create a new role
        const newMailTemplate = await models.MailTemplate.create(
            {
                mail_template_code,
                source_type,
                source,
                subject,
                type,
                template,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return newMailTemplate
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.getMailTemplateByCode = async (code) => {
    const mailTemplate = await models.MailTemplate.findOne({
        where: {
            mail_template_code: code,
        },
    })

    if (mailTemplate) {
        return mailTemplate
    } else {
        const err = new Error("Mail template not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.updateMailTemplate = async (req) => {
    const { source_type, source, subject, type, template } = req.body

    const mailTemplate = await models.MailTemplate.findOne({
        where: {
            mail_template_code: req.params.code,
        },
    })

    if (!mailTemplate) {
        const err = new Error("Mail template not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedMailTemplate]] =
            await models.MailTemplate.update(
                {
                    source_type,
                    source,
                    subject,
                    type,
                    template,
                    updated_by: req.user.user_code,
                },
                {
                    where: { mail_template_code: req.params.code },
                    returning: true,
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        if (updated === 0 && !updatedMailTemplate) {
            throw new Error("Failed to update mail template")
        }

        await transaction.commit()

        return updatedMailTemplate
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.deleteMailTemplate = async (req) => {
    const code = req.params.code
    const transaction = await sequelize.transaction()

    try {
        const deleted = await models.MailTemplate.destroy({
            where: { mail_template_code: code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            const err = new Error("mail template not found or already deleted");
            err.statusCode = 404;
            throw err;
        }

        await transaction.commit()

        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
