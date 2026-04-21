const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")
const { Op, where } = require("sequelize")

exports.list = async (req, res) => {
    const {
        task_code,
        source_type,
        source,
        view_target,
        view_url,
        process_target,
        process_url,
        duration,
        created_by,
        updated_by,
    } = req.query

    const whereClause = {}

    if (task_code) {
        whereClause.task_code = { [Op.iLike]: `%${task_code}%` }
    }

    if (source_type) {
        whereClause.source_type = { [Op.iLike]: `%${source_type}%` }
    }

    if (source) {
        whereClause.source = { [Op.iLike]: `%${source}%` }
    }

    if (view_target) {
        whereClause.view_target = { [Op.iLike]: `%${view_target}%` }
    }

    if (view_url) {
        whereClause.view_url = { [Op.iLike]: `%${view_target}%` }
    }

    if (process_target) {
        whereClause.process_target = { [Op.iLike]: `%${process_target}%` }
    }

    if (process_url) {
        whereClause.process_url = { [Op.iLike]: `%${process_url}%` }
    }

    if (duration) {
        whereClause.duration = { [Op.iLike]: `%${duration}%` }
    }

    if (created_by) {
        whereClause.created_by = { [Op.iLike]: `%${created_by}%` }
    }

    if (updated_by) {
        whereClause.updated_by = { [Op.iLike]: `%${updated_by}%` }
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Task, query, req)

    return data
}

function generateUniqueTaskCode() {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    let randomString = ""

    for (let i = 0; i < 7; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length)
        randomString += characters[randomIndex]
    }
    return `T${randomString}`
}

exports.create = async (req) => {
    const {
        task,
        source_type,
        source,
        view_target,
        view_url,
        process_target,
        process_url,
        // duration,
    } = req.body
    const user = req.user

    const transaction = await sequelize.transaction()
    try {
        let task_code
        let existingTaskCode
        do {
            task_code = generateUniqueTaskCode()
            existingTaskCode = await models.Task.findOne({
                where: { task_code },
            })
        } while (existingTaskCode)

        const newTask = await models.Task.create(
            {
                task_code,
                task,
                source_type,
                source,
                view_target,
                view_url,
                process_target,
                process_url,
                // duration,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return newTask
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.update = async (req) => {
    const {
        task,
        source_type,
        source,
        view_target,
        view_url,
        process_target,
        process_url,
        // duration,
    } = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedTask]] = await models.Task.update(
            {
                task,
                source_type,
                source,
                view_target,
                view_url,
                process_target,
                process_url,
                // duration,
                updated_by: user.user_code,
            },
            {
                where: { task_code: req.params.code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        if (updated === 0 && !updatedTask) {
            throw new Error("Failed to update task")
        }

        await transaction.commit()

        return updatedTask
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.delete = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const task = await models.Task.findOne({
            where: {
                task_code: req.params.code,
            },
            transaction,
        })

        if (!task) {
            const err = new Error("task not found");
            err.statusCode = 404;
            throw err;
        }

        const deleted = await models.Task.destroy({
            where: { task_code: req.params.code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            throw new Error("task not found or already deleted")
        }

        await transaction.commit()

        return task
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
