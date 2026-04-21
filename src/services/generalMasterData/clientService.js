const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { code: { [Op.iLike]: `%${search}%` } },
            { description: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    return await pagination(models.Client, query, req)
}

exports.create = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const payload = req.body
        const client = await models.Client.create(
            {
                code: payload.code,
                description: payload.description,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            {
                transaction,
                auditContext:{req, models}
            }
        );

        await transaction.commit();
        return client;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
}

exports.update = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const payload = req.body
        const [client, updated] = await models.Client.update(
            {
                code: payload.code,
                description: payload.description,
                updated_by: req.user.user_code,
            },
            {
                where:{id:req.params.id},
                transaction,
                individualHooks: true,
                auditContext:{req, models}
            }
        );

        await transaction.commit();
        return updated;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
}

exports.delete = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const result = await models.Client.destroy(
            {
                where:{id:req.params.id},
                transaction,
                individualHooks: true,
                auditContext:{req, models}
            }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
}
