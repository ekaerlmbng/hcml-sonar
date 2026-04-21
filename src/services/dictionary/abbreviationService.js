const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.list = async (req) => {
    const {
        search,
    } = req.query;

    const whereClause = {};

    if (search) {
        whereClause[Op.or] = [
            { code: {[Op.iLike]: `%${search}%`}},
            { description: {[Op.iLike]: `%${search}%`}},
        ]
    }

    const query = {
        whereClause
    };

    return await pagination(models.Abbreviation, query, req);
};

exports.create = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const payload = req.body;

        const result = await models.Abbreviation.create(
            {
                code: payload.code,
                description: payload.description,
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
        throw error
    }
};


exports.update = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const payload = req.body
        const [abbreviation, updated] = await models.Abbreviation.update(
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
        const result = await models.Abbreviation.destroy(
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

exports.detail = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const result = await models.Abbreviation.findOne(
            {
                where:{id:req.params.id},
            }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
}
