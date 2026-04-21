const { Op } = require("sequelize");
const models = require("../../models");
const pagination = require("../../utils/pagination");
const { sequelize } = require("../../config/database");

exports.list = async (req) => {
    const { search } = req.query;

    const whereClause = {};

    if (search) {
        whereClause[Op.or] = [
            { nsc: { [Op.iLike]: `%${search}%` } },
            { description: { [Op.iLike]: `%${search}%` } },
            { definition_eng: { [Op.iLike]: `%${search}%` } },
            { definition_ind: { [Op.iLike]: `%${search}%` } },
        ];
    }

    const query = { whereClause };

    return await pagination(models.Nato, query, req);
};

exports.create = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const payload = req.body;

        const result = await models.Nato.create(
            {
                nsc: payload.nsc,
                description: payload.description,
                definition_eng: payload.definition_eng,
                definition_ind: payload.definition_ind,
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
        const payload = req.body;

        const [affectedRows] = await models.Nato.update(
            {
                description: payload.description,
                definition_eng: payload.definition_eng,
                definition_ind: payload.definition_ind,
                updated_by: req.user.user_code,
            },
            {
                where: { id: req.params.id }, // id = nsc
                transaction,
                individualHooks: true,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return affectedRows;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.delete = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const result = await models.Nato.destroy({
            where: { id: req.params.id }, // id = nsc
            transaction,
            individualHooks: true,
            auditContext: { req, models },
        });

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.detail = async (req) => {
    try {
       return await models.Nato.findOne({
            where: { id: req.params.id }, // id = nsc
        });
    } catch (error) {
        throw error
    }
};
