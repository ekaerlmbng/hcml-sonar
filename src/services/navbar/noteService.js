const { Op, ForeignKeyConstraintError } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")

const { sequelize } = require("../../config/database")

exports.list = async (req) => {
    return await models.Note.findAll();
};

exports.create = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const payload = req.body;
        const note = await models.Note.create(
            {
                title: payload.title,
                note: payload.note,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            {
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return note;

    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.update = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const payload = req.body
        const [note, updated] = await models.Note.update(
            {
                title: payload.title,
                note: payload.note,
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
        const result = await models.Note.destroy(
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
        const result = await models.Note.findOne(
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
