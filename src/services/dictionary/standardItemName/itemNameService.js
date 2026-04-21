const { Op, ForeignKeyConstraintError } = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")

const { sequelize } = require("../../../config/database")

exports.list = async (req) => {
    const {
        inc,
        item_name,
        short_name,
        definition_eng,
        definition_ind,
        status,
        colloquial,
        class_group
    } = req.query;

    const whereAnd = [];
    const whereColloquial = {}

    if (inc) {
        const keywords = inc.split(" ").filter(Boolean);

        keywords.forEach(word => {
            whereAnd.push({
                inc: {
                    [Op.iLike]: `%${word}%`
                }
            });
        });
    }
    if (item_name) {
        const keywords = item_name.split(" ").filter(Boolean);

        keywords.forEach(word => {
            whereAnd.push({
                item_name: {
                    [Op.iLike]: `%${word}%`
                }
            });
        });
    }
    if (short_name) {
        whereAnd.push({ short_name: { [Op.iLike]: `%${short_name}%` } });
    }
    if (definition_eng) {
        whereAnd.push({ definition_eng: { [Op.iLike]: `%${definition_eng}%` } });
    }
    if (definition_ind) {
        whereAnd.push({ definition_ind: { [Op.iLike]: `%${definition_ind}%` } });
    }
    if (status) {
        whereAnd.push({ status: { [Op.iLike]: `%${status}%` } });
    }

    if(class_group && class_group === "true") {
        whereAnd.push({ class_group: null });
    }

    const query = {};

    if (whereAnd.length > 0) {
        query.where = {[Op.and]: whereAnd};
    }

    if(colloquial){
        whereColloquial.colloquial_name = { [Op.iLike]: `%${colloquial}%` }
    }

    query.include = [
        {
            model: models.ItemNameColloquial,
            as: "colloquials",
            where: whereColloquial,
            attributes: [],
            required: Object.keys(whereColloquial).length > 0,
        }
    ]

    return await pagination(models.ItemName, query, req);
};

exports.create = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const payload = req.body;
        const item = await models.ItemName.create(
            {
                client: req.user.client,
                inc: payload.inc,
                item_name: payload.item_name,
                short_name: payload.short_name,
                definition_eng: payload.definition_eng ?? null,
                definition_ind: payload.definition_ind ?? null,
                status: "sap",
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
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

exports.update = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const payload = req.body
        const [itemName, updated] = await models.ItemName.update(
            {
                client: payload.client,
                inc: payload.inc,
                item_name: payload.item_name,
                short_name: payload.short_name,
                definition_eng: payload.definition_eng ?? null,
                definition_ind: payload.definition_ind ?? null,
                status: payload.status,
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
        const result = await models.ItemName.destroy(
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

        if (error.name === "SequelizeForeignKeyConstraintError") {
            const err = new Error("This item name cannot be deleted because it is still used by other items.");
            err.statusCode = 404;
            throw err;
        }

        throw new Error("Failed to delete item name");
    }
}

exports.detail = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const result = await models.ItemName.findOne(
            {
                where:{id:req.params.id},
                include:[
                    {model: models.ItemNameImage, as: "images"},
                    {model: models.ItemNameColloquial, as: "colloquials"},
                    {
                        model: models.ItemNameMaterialType,
                        as: "material_types",
                        include:{
                            model:models.MaterialType,
                            as: "material_types_detail"
                        }
                    },
                    {
                        model: models.ItemNameMaterialGroup,
                        as: "material_groups",
                        include:{
                            model:models.MaterialGroup,
                            as: "material_groups_detail"
                        }
                    }
                ]
            }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
}

exports.createOrUpdate = async (payload) => {
    const transaction = await sequelize.transaction();
    try {
        const result = await models.ItemName.bulkCreate(payload, {
            transaction,
            updateOnDuplicate: [
                'client',
                'item_name',
                'short_name',
                'definition_eng',
                'definition_ind',
                'status',
                'created_by',
                'updated_by',
                'updated_at'
            ],
            conflictAttributes: ['inc']
        });

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
}
