const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.get = async (req) => {
    const {
        plant_location,
        plant,
        location,
        location_description,
        created_by,
        updated_by,
    } = req.query
    const whereClause = {}

    if (plant_location) {
        whereClause.plant_location = { [Op.iLike]: `%${plant_location}%` }
    }

    if (plant) {
        whereClause.plant = { [Op.iLike]: `%${plant}%` }
    }

    if (location) {
        whereClause.city = { [Op.iLike]: `%${city}%` }
    }

    if (location_description) {
        whereClause.location_description = {
            [Op.iLike]: `%${location_description}%`,
        }
    }

    if (created_by) {
        whereClause.created_by = { [Op.iLike]: `%${created_by}%` }
    }

    if (updated_by) {
        whereClause.updated_by = { [Op.iLike]: `%${updated_by}%` }
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.PlantLocation, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [plantLocation, created] = await models.PlantLocation.upsert(
            {
                plant_location: payload.plant_location,
                plant: payload.plant,
                location: payload.location,
                location_description: payload.location_description,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return plantLocation
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.updateUnloadingPoint = async (req) => {
    const payload = req.body
    if(!payload.unloading_point){
        const err = new Error(`Unloading Point required`);
        err.statusCode = 400;
        throw err;
    }
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [updated, plantLocation] = await models.PlantLocation.update(
            {
                unloading_point: payload.unloading_point,
                updatedAt: user.user_code,
            },
            {
                where: { plant_location: req.params.plant_location },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        await transaction.commit()

        return plantLocation
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
