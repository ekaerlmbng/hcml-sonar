const { Op, where } = require("sequelize")
const models = require("../../models")
const { sequelize } = require("../../config/database")
const pagination = require("../../utils/pagination")
const generate = require("../../helpers/generateCode")
const {uploadBinary} = require("../../utils/webhookSharepoint");

exports.list = async (req) => {
    const user = req.user
    const {
        packaging_code,
        description,
        width,
        length,
        height,
        volume,
        weight,
        material_type
    } = req.query

    const whereClause = {}

    if (packaging_code) {
        whereClause.packaging_code = packaging_code
    }

    if (description) {
        whereClause.description = description
    }

    if (width) {
        whereClause.width = width
    }

    if (length) {
        whereClause.length = { [Op.eq]: length }
    }

    if (height) {
        whereClause.height = { [Op.eq]: height }
    }

    if (volume) {
        whereClause.volume = { [Op.eq]: volume }
    }

    if (weight) {
        whereClause.weight = { [Op.eq]: weight }
    }

    if (material_type) {
        whereClause.material_type = { [Op.eq]: material_type }
    }

    const query = {
        where: whereClause,
        order: [["updated_at", "DESC"]],
    }

    const expediting_packaging = await pagination(models.ExpeditingPackaging, query, req)
    for(let i in expediting_packaging.data){
        expediting_packaging.data[i].packaging_photo = JSON.parse(expediting_packaging.data[i].packaging_photo)
        if(expediting_packaging.data[i].msds_photo){
            expediting_packaging.data[i].msds_photo = JSON.parse(expediting_packaging.data[i].msds_photo)
        }
    }
    return expediting_packaging
}

exports.detail = async (req) => {
    const expediting_packaging = await models.ExpeditingPackaging.findOne({
        where: {
            packaging_code: req.params.packaging_code,
        },
    })
    if (!expediting_packaging) {
        const err = new Error(`expediting packaging not found`);
        err.statusCode = 404;
        throw err;
    }

    return expediting_packaging
}

exports.create = async (req) => {
    const payload = req.body

    // Generate Expediting Number
    var expediting_packaging = {}
    var packaging_code
    do {
        packaging_code = `PC-${generate.getCode()}`
        expediting_packaging = await models.ExpeditingPackaging.findOne({
            where: {
                packaging_code: packaging_code,
            },
        })
    } while (expediting_packaging)

    const uploadedFields = ['packaging_photo', 'msds_photo']
    let uploadDocument = {}

    const transaction = await sequelize.transaction()
    try {
        uploadDocument = await uploadBinary(req, uploadedFields)

        const expediting_packaging = await models.ExpeditingPackaging.create(
            {
                packaging_code: packaging_code,
                description: payload.description,
                width: payload.width,
                length: payload.length,
                height: payload.height,
                volume: payload.volume,
                weight: payload.weight,
                material_type: payload.material_type,
                packaging_photo: JSON.stringify(uploadDocument.packaging_photo),
                msds_photo: (req.files.msds_photo) ? JSON.stringify(uploadDocument.msds_photo) : null
            },
            { transaction, req, models }
        )
        await transaction.commit()
        return expediting_packaging
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.update = async (req) => {
    const payload = req.body

    // Get Expediting
    const expediting_packaging = await models.ExpeditingPackaging.findOne({
        where: {
            packaging_code: req.params.packaging_code,
        },
    })

    if (!expediting_packaging) {
        const err = new Error(`expediting packaging not found`);
        err.statusCode = 404;
        throw err;
    }

    const uploadedFields = ['packaging_photo', 'msds_photo']
    let uploadDocument = {}

    // Update Expediting
    const transaction = await sequelize.transaction()
    try {
        uploadDocument = await uploadBinary(req, uploadedFields)

        const [updated, [updatedExpediting]] = await models.ExpeditingPackaging.update(
            {
                description: payload.description,
                width: payload.width,
                length: payload.length,
                height: payload.height,
                volume: payload.volume,
                weight: payload.weight,
                material_type: payload.material_type,
                packaging_photo: JSON.stringify(uploadDocument.packaging_photo,),
                msds_photo: (req.files.msds_photo) ? JSON.stringify(uploadDocument.msds_photo) : null
            },
            {
                where: { packaging_code: req.params.packaging_code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        await transaction.commit()
        return true
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.delete = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const expediting_packaging = await models.ExpeditingPackaging.findOne({
            where: {
                packaging_code: req.params.packaging_code,
            }
        })

        if (!expediting_packaging) {
            const err = new Error(`expediting packaging not found`);
            err.statusCode = 404;
            throw err;
        }


        const deleted = await models.ExpeditingPackaging.destroy({
            where: { packaging_code: req.params.packaging_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        await transaction.commit()
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}