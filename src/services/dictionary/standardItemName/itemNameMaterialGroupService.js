const { Op, where } = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")

exports.list = async (req) => {
    const whereClause = {};

    const query = {
        where: whereClause,
    }

    return await pagination(models.ItemNameMaterialGroup, query, req);
};

exports.create = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const payload = req.body;
        const item = await models.ItemNameMaterialGroup.create(
            {
                inc: payload.inc,
                material_group: payload.material_group,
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
        const result = await models.ItemNameMaterialGroup.destroy(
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