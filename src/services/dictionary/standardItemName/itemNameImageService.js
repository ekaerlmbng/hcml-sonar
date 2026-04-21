const {Op, where} = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const {sequelize} = require("../../../config/database")
const {uploadBinary} = require("../../../utils/webhookSharepoint");

exports.list = async (req) => {
    const {
        inc,
    } = req.query;

    const whereClause = {};

    if (inc) {
        whereClause.inc = {[Op.iLike]: `%${inc}%`};
    }

    const query = {
        where: whereClause,
    }

    return await pagination(models.ItemNameImage, query, req);
};

exports.detail = async (req) => {
    return await models.ItemNameImage.findOne({
        where: {id: req.params.id},
    });
};


exports.create = async (req) => {
    const transaction = await sequelize.transaction();
    const uploadedFields = ['images']
    let uploadDocument = {}

    try {
        const { inc } = req.body;

        uploadDocument = await uploadBinary(req, uploadedFields)
        const images = uploadDocument.images || [];

        const imagesData = images.map((file) => {
            return {
                inc,
                image: JSON.stringify(file),
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            };
        });

        const result = await models.ItemNameImage.bulkCreate(
            imagesData,
            { transaction }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};


exports.delete = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const imageData = await models.ItemNameImage.findOne({
            where: { id: req.params.id },
            transaction
        });

        if (!imageData) {
            const err = new Error("Image not found");
            err.statusCode = 404;
            throw err;
        }

        const result = await models.ItemNameImage.destroy({
            where: { id: req.params.id },
            transaction,
            individualHooks: true,
            auditContext: { req, models }
        });
        await transaction.commit();

        return result;

    } catch (error) {
        await transaction.rollback();
        throw error
    }
};