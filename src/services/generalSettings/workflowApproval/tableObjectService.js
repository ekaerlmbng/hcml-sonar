const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")
const { Op, where } = require("sequelize")

exports.list = async (req, res) => {
    const { table_object_code, object, attribute } = req.query

    const whereClause = {}

    if (table_object_code) {
        whereClause.table_object_code = { [Op.iLike]: `%${table_object_code}%` }
    }

    if (object) {
        whereClause.object = { [Op.iLike]: `%${object}%` }
    }

    if (attribute) {
        whereClause.attribute = { [Op.iLike]: `%${attribute}%` }
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.TableObject, query, req)

    return data
}

function generateUniqueTableObjectCode() {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    let randomString = ""

    for (let i = 0; i < 7; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length)
        randomString += characters[randomIndex]
    }
    return `TO${randomString}`
}

exports.create = async (req) => {
    const { table_object_code, object, attribute } = req.body
    const user = req.user

    const transaction = await sequelize.transaction()
    try {

        const newTableObject = await models.TableObject.create(
            {
                table_object_code,
                object,
                attribute,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return newTableObject
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.update = async (req) => {
    const { object, attribute } = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedTableObject]] = await models.TableObject.update(
            {
                object,
                attribute,
                updated_by: user.user_code,
            },
            {
                where: { table_object_code: req.params.code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        if (updated === 0 && !updatedTableObject) {
            throw new Error("Failed to update table object")
        }

        await transaction.commit()

        return updatedTableObject
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        throw error
    }
}

exports.delete = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const tableObject = await models.TableObject.findOne({
            where: {
                table_object_code: req.params.code,
            },
            transaction,
        })

        if (!tableObject) {
            const err = new Error("Table Object not found");
            err.statusCode = 404;
            throw err;
        }

        const deleted = await models.TableObject.destroy({
            where: { table_object_code: req.params.code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            throw new Error("table object not found or already deleted")
        }

        await transaction.commit()

        return tableObject
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
