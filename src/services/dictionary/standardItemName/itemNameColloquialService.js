const { Op, where } = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")

exports.list = async (req) => {
    const {
        inc,
    } = req.query;

    const whereClause = {};

    if (inc) {
        whereClause.inc = { [Op.iLike]: `%${inc}%` };
    }

    const query = {
        where: whereClause,
    }

    return await pagination(models.ItemNameColloquial, query, req);
};

exports.create = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const payload = req.body;

        const item = await models.ItemNameColloquial.create(
            {
                inc: payload.inc,
                colloquial_name: payload.colloquial_name,
                created_by:req.user.user_code,
                updated_by:req.user.user_code
            },
            {
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return item;

    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.delete = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const result = await models.ItemNameColloquial.destroy(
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