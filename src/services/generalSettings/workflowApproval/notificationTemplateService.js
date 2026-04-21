const { Op, where } = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")

function generateUniqueNotificationTemplateCode() {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    let randomString = ""

    for (let i = 0; i < 7; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length)
        randomString += characters[randomIndex]
    }
    return `NT${randomString}`
}

exports.createNotificationTemplate = async (req) => {
    const { source_type, source, subject, message, target_url, wa_message } =
        req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        let notification_template_code
        let existingNotificationTemplateCode
        do {
            notification_template_code =
                generateUniqueNotificationTemplateCode()
            existingNotificationTemplateCode =
                await models.NotificationTemplate.findOne({
                    where: { notification_template_code },
                })
        } while (existingNotificationTemplateCode)
        // Create a new role
        const newMailTemplate = await models.NotificationTemplate.create(
            {
                notification_template_code,
                source_type,
                source,
                subject,
                message,
                wa_message: wa_message ?? null,
                target_url,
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

exports.listNotificationTemplate = async (req) => {
    const {
        notification_template_code,
        source_type,
        source,
        subject,
        message,
        wa_message,
        target_url,
        created_by,
        updated_by,
    } = req.query
    const whereClause = {}

    if (notification_template_code) {
        whereClause.notification_template_code = notification_template_code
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

    if (message) {
        whereClause.message = { [Op.iLike]: `%${message}%` }
    }

    if (wa_message) {
        whereClause.wa_message = { [Op.iLike]: `%${wa_message}%` }
    }

    if (target_url) {
        whereClause.target_url = { [Op.iLike]: `%${target_url}%` }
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

    const data = await pagination(models.NotificationTemplate, query, req)

    return data
}

exports.getNotificationTemplate = async (code) => {
    const notificationTemplate = await models.NotificationTemplate.findOne({
        where: {
            notification_template_code: code,
        },
    })

    if (notificationTemplate) {
        return notificationTemplate
    } else {
        const err = new Error("Notification template not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.updateNotificationTemplate = async (req) => {
    const { source_type, source, subject, message, target_url, wa_message } =
        req.body

    const notificationTemplate = await models.NotificationTemplate.findOne({
        where: {
            notification_template_code: req.params.code,
        },
    })

    if (!notificationTemplate) {
        const err = new Error("Notification template not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedNotificationTemplate]] =
            await models.NotificationTemplate.update(
                {
                    source_type,
                    source,
                    subject,
                    message,
                    wa_message: wa_message ?? null,
                    target_url,
                    updated_by: req.user.user_code,
                },
                {
                    where: { notification_template_code: req.params.code },
                    returning: true,
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        if (updated === 0 && !updatedNotificationTemplate) {
            throw new Error("Failed to update notification template")
        }

        await transaction.commit()

        return updatedNotificationTemplate
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.deleteNotificationTemplate = async (req) => {
    const code = req.params.code
    const transaction = await sequelize.transaction()

    try {
        const deleted = await models.NotificationTemplate.destroy({
            where: { notification_template_code: code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            throw new Error(
                "notification template not found or already deleted"
            )
        }

        await transaction.commit()

        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
