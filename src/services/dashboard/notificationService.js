const models = require("../../models")
const { Op } = require("sequelize")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const replaceTemplate = require('../../helpers/replaceTemplate')

exports.get = async (req) => {
    const { notifiable_type, notification_data, order } = req.query
    const whereClause = {}
    var orderClause = []

    if (notifiable_type) {
        whereClause.notifiable_type = { [Op.iLike]: `%${notifiable_type}%` }
    }

    if (notification_data) {
        whereClause.notification_data = { [Op.iLike]: `%${notification_data}%` }
    }

    // if (order) {
        orderClause.push(["created_at", order || "DESC"])
    // }

    whereClause.user_code = req.user.user_code

    const query = {
        where: whereClause,
        order: orderClause,
    }

    return await pagination(models.Notification, query, req)
}

exports.getByID = async (req) => {
    return await models.Notification.findByPk(req.params.id)
}

exports.read = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedNotification]] =
            await models.Notification.update(
                { read_at: new Date().toISOString() }, // Fields to update
                {
                    where: { id: req.params.id },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                } // Condition for the update
            )

        if (updated === 0 && !updatedNotification) {
            const err = new Error("notification not found");
            err.statusCode = 404;
            throw err;
        }

        await transaction.commit()

        return updatedNotification
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.readAll = async (req) => {
    const currentDate = new Date().toISOString()
    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedNotification]] =
            await models.Notification.update(
                { read_at: currentDate },
                {
                    where: { read_at: null, user_code: req.user.user_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        if (updated === 0 && !updatedNotification) {
            const err = new Error("notification not found");
            err.statusCode = 404;
            throw err;
        }
        await transaction.commit()

        return await models.Notification.findAll({
            where: { read_at: currentDate, user_code: req.user.user_code },
        })
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.create = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const notificationTemplate = await models.NotificationTemplate.findByPk(req.body.notification_template_code);

        let data = []
        for(let i in req.body.to){
            const replacedMessage = replaceTemplate.replace(notificationTemplate.message, req.body.source)
            data[i] = {
                notifiable_type: req.body.notifiable_type,
                user_code: req.body.to[i].user_code,
                notification_data: JSON.stringify({
                    sender: req.user.user_code,
                    sender_name: req.user.name,
                    message: replacedMessage,
                    url: notificationTemplate.target_url
                }),
                read_at: null,
            }
        }
        const notification = await models.Notification.bulkCreate(data, { transaction })
        await transaction.commit()
        return notification
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
