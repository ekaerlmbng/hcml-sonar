const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search, func_loc } = req.query

    const whereClause = {}

    if(func_loc) {
        whereClause.func_loc = func_loc
    }

    if (search) {
        whereClause[Op.or] = [
            { equipment: { [Op.iLike]: `%${search}%` } },
            { equipment_name: { [Op.iLike]: `%${search}%` } }
        ]
    }

    const query = {
        where: whereClause,
        include: [
            {
                model: models.FuncLocation,
                as: "func_locations",
                include: [
                    {
                        model: models.Equipment,
                        as: "equipments",
                    },
                    {
                        model: models.PlannerGroup,
                        as: "planner_groups",
                    },
                    {
                        model: models.MainWorkCenter,
                        as: "main_work_centers",
                    },
                ],
            }
        ]
    }

    const data = await pagination(models.Equipment, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [equipment, created] = await models.Equipment.upsert(
            {
                equipment: payload.equipment,
                equipment_name: payload.equipment_name,
                func_loc: payload.func_loc,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return equipment
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}