const { Op, where } = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")

exports.getScriptPagination = async (req) => {
    const { script_code, description, action, created_by, updated_by } =
        req.query
    const whereClause = {}

    if (script_code) {
        whereClause.script_code = script_code
    }

    if (description) {
        whereClause.description = { [Op.iLike]: `%${description}%` }
    }

    if (action) {
        whereClause.action = { [Op.iLike]: `%${action}%` }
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

    const data = await pagination(models.Script, query, req)

    return data
}

exports.getScript = async () => {
    return await models.Script.findAll()
}

function generateUniqueScriptCode() {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    let randomString = ""

    for (let i = 0; i < 7; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length)
        randomString += characters[randomIndex]
    }
    return `S${randomString}`
}

exports.creatScript = async (req) => {
    const { description, action } = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        let script_code
        let existingScriptCode
        do {
            script_code = generateUniqueScriptCode()
            existingScriptCode = await models.Script.findOne({
                where: { script_code },
            })
        } while (existingScriptCode)
        // Create a new role
        const newScript = await models.Script.create(
            {
                script_code,
                description,
                action,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return newScript
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.getScriptByCode = async (code) => {
    const script = await models.Script.findOne({
        where: {
            script_code: code,
        },
    })

    if (script) {
        return script
    } else {
        const err = new Error("Script not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.updateScript = async (req) => {
    const { description, action } = req.body
    const transaction = await sequelize.transaction()

    const script = await models.Script.findOne({
        where: {
            script_code: req.params.code,
        },
    })

    if (!script) {
        const err = new Error("Script not found");
        err.statusCode = 404;
        throw err;
    }

    try {
        const [updated, [updatedScript]] = await models.Script.update(
            {
                description,
                action,
                updated_by: req.user.user_code,
            },
            {
                where: { script_code: req.params.code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        if (updated === 0 && !updatedScript) {
            throw new Error("Failed to update script")
        }

        await transaction.commit()

        return updatedScript
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.deleteScript = async (req) => {
    const code = req.params.code
    const transaction = await sequelize.transaction()

    try {
        const deleted = await models.Script.destroy({
            where: { script_code: code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            throw new Error("script not found or already deleted")
        }

        await transaction.commit()

        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
