const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")
const generateCode = require("../../helpers/generateCode")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { plngrp_plant: { [Op.iLike]: `%${search}%` } },
            { plant_code: { [Op.iLike]: `%${search}%` } },
            { planner_group: { [Op.iLike]: `%${search}%` } },
            { planner_group_name: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.PlannerGroup, query, req)
    return data
}
exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [plannerGroup, created] = await models.PlannerGroup.upsert(
            {
                plngrp_plant: payload.plngrp_plant,
                plant_code: payload.plant_code,
                planner_group: payload.planner_group,
                planner_group_name: payload.planner_group_name,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return plannerGroup
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}