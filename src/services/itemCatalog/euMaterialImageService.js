const { Op, where } = require("sequelize")
const models = require("../../models")
const { sequelize } = require("../../config/database")
const {uploadBinary} = require("../../utils/webhookSharepoint");

exports.create = async (req) => {
    const { material_number } = req.params
    const transaction = await sequelize.transaction()
    let uploadDocument = {}
    const uploadedFields = ['eu_material_images']

    try {
        uploadDocument = await uploadBinary(req, uploadedFields)
        const images = uploadDocument.eu_material_images || [];

        const payload = images.map(file => ({
            material_number,
            image: JSON.stringify(file),
        }));

        const euMaterialImage = await models.EuMaterialImage.bulkCreate(
            payload,
            { transaction }
        );

        await transaction.commit()
        return euMaterialImage
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.delete = async (req) => {
    const { id } = req.params
    const transaction = await sequelize.transaction()
    try {
        const euMaterialImage = await models.EuMaterialImage.findByPk(id)

        const deleted = await models.EuMaterialImage.destroy({
            where: { id },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        await transaction.commit()
        return deleted
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
