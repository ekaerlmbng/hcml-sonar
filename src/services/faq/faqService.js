const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.getAllFaq = async (req) => {
    const { search } = req.query

    const whereClause = {}
    if(search) {
        whereClause[Op.or] = [
            { question: { [Op.iLike]: `%${search}%` } },
            { answer: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Faq, query, req)

    return data
}

exports.createFaq = async (req) => {
    const { question, answer } = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        // Create a new faq
        const newFaq = await models.Faq.create(
            {
                question,
                answer,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            {
                transaction,
                req,
                models,
            }
        )

        await transaction.commit()

        return newFaq
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.getFaqById = async (id) => {
    const faq = await models.Faq.findOne({
        where: {
            id: id,
        },
    })

    if (faq) {
        return { message: "faq retrieved successfully", faq: faq }
    } else {
        const err = new Error("faq not found");
        err.statusCode = 401;
        throw err;
    }
}

exports.updateFaq = async (req) => {
    const { question, answer } = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const faq = await models.Faq.findOne(
            {
                where: {
                    id: req.params.id,
                },
            },
            { transaction }
        )

        if (!faq) {
            const err = new Error("faq not found");
            err.statusCode = 401;
            throw err;
        }

        const [updated, [updatedFaq]] = await models.Faq.update(
            {
                question,
                answer,
                updated_by: user.user_code,
            },
            {
                where: { id: req.params.id },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                faq,
                models,
            }
        )

        await transaction.commit()

        return faq // Return the updated faq
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.deleteFaq = async (req) => {
    const id = req.params.id
    const transaction = await sequelize.transaction()

    try {
        const faq = await models.Faq.findOne(
            {
                where: {
                    id,
                },
            },
            { transaction }
        )

        if (!faq) {
            const err = new Error("faq not found");
            err.statusCode = 401;
            throw err;
        }

        const deleted = await models.Faq.destroy({
            where: { id },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        await transaction.commit()

        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
