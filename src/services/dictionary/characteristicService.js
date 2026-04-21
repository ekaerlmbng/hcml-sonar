const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const generateCode = require("../../utils/generateCode")

exports.list = async (req) => {
    const {
        search,
    } = req.query;

    const whereClause = {};

    if (search) {
        whereClause[Op.or] = [
            { characteristic: {[Op.iLike]: `%${search}%`}},
            { char_sap: {[Op.iLike]: `%${search}%`}},
        ]
    }

    const query = {
        where:whereClause
    };

    return await pagination(models.Characteristic, query, req);
};

exports.create = async (req) => {
    const transaction = await sequelize.transaction();

    let code
    let existCharacteristicCode
    do {
        code = `CH${generateCode.generateCode(5,"number")}`
        existCharacteristicCode = await models.Characteristic.findOne({
            where: {code},
        })
    } while (existCharacteristicCode)

    try {
        const payload = req.body;

        const result = await models.Characteristic.create(
            {
                code: code,
                characteristic: payload.characteristic,
                char_sap: payload.char_sap,
                single_or_multiple: payload.single_or_multiple,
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
        const [itemName, updated] = await models.Characteristic.update(
            {
                characteristic: payload.characteristic,
                char_sap: payload.char_sap,
                single_or_multiple: payload.single_or_multiple,
                created_by: req.user.user_code,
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
        const result = await models.Characteristic.destroy(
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
        if (error.name === "SequelizeForeignKeyConstraintError") {
            const err = new Error("This characteristic cannot be deleted because it is still used by other items.");
            err.statusCode = 409;
            throw err;
        }

        throw new Error("Failed to delete characteristic. Please try again later.");
    }
}

exports.detail = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const result = await models.Characteristic.findOne(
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
