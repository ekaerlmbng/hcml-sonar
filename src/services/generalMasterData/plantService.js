const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.get = async (req) => {
    const { plant, plant_description, city, address, created_by, updated_by } =
        req.query
    const whereClause = {}

    if (plant) {
        whereClause.plant = { [Op.iLike]: `%${plant}%` }
    }

    if (plant_description) {
        whereClause.plant_description = { [Op.iLike]: `%${plant_description}%` }
    }

    if (city) {
        whereClause.city = { [Op.iLike]: `%${city}%` }
    }

    if (address) {
        whereClause.address = { [Op.iLike]: `%${address}%` }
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

    const data = await pagination(models.Plant, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [plant, created] = await models.Plant.upsert(
            {
                plant: payload.plant,
                plant_description: payload.plant_description,
                city: payload.city,
                address: payload.address,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return plant
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
