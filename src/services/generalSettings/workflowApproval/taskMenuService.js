const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")
const { Op, where } = require("sequelize")

exports.list = async (req, res) => {
    const { parent_id, task_code, menu, icon, attribute, sequence } = req.query

    const whereClause = {}

    if (parent_id) {
        whereClause.parent_id = { [Op.iLike]: `%${parent_id}%` }
    }

    if (task_code) {
        whereClause.task_code = { [Op.iLike]: `%${task_code}%` }
    }

    if (menu) {
        whereClause.menu = { [Op.iLike]: `%${menu}%` }
    }

    if (icon) {
        whereClause.icon = { [Op.iLike]: `%${icon}%` }
    }

    if (attribute) {
        whereClause.attribute = { [Op.iLike]: `%${attribute}%` }
    }

    if (sequence) {
        whereClause.sequence = { [Op.iLike]: `%${sequence}%` }
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.TaskMenu, query, req)

    return data
}

exports.create = async (req) => {
    const { parent_id, task_code, menu, icon, attribute } = req.body
    const user = req.user

    const transaction = await sequelize.transaction()
    try {
        const getLast = await models.TaskMenu.findOne({
            where: { task_code: task_code },
            order: [["sequence", "DESC"]],
            transaction,
        })

        const newTaskMenu = await models.TaskMenu.create(
            {
                parent_id,
                task_code,
                menu,
                icon,
                attribute,
                sequence: !getLast ? 0 : getLast.sequence + 1,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return newTaskMenu
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.update = async (req) => {
    const { parent_id, task_code, menu, icon, attribute, sequence } = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedTaskMenu]] = await models.TaskMenu.update(
            {
                parent_id,
                task_code,
                menu,
                icon,
                attribute,
                sequence,
                updated_by: user.user_code,
            },
            {
                where: { id: req.params.id },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        if (updated === 0 && !updatedTaskMenu) {
            throw new Error("Failed to update task menu")
        }

        await transaction.commit()

        return updatedTaskMenu
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.delete = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const deleted = await models.TaskMenu.destroy({
            where: { id: req.params.id },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            throw new Error("task menu not found or already deleted")
        }

        await transaction.commit()

        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.updateSequence = async (req) => {
    const { sequence } = req.body

    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedSequence]] = await models.TaskMenu.update(
            {
                sequence,
                updated_by: req.user.user_code,
            },
            {
                where: { id: req.params.id },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        if (updated === 0 && !updatedSequence) {
            throw new Error("Failed to update sequence task menu")
        }

        await transaction.commit()

        return updatedSequence
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}
