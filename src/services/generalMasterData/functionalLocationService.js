const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.view = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { func_loc: { [Op.iLike]: `%${search}%` } },
            { func_loc_description: { [Op.iLike]: `%${search}%` } },
        ]
    }

    const query = {
        where: whereClause,
        include: [
            {
                model: models.MainWorkCenter,
                as: "main_work_centers",
            },
            {
                model: models.PlannerGroup,
                as: "planner_groups",
            },
            {
                model: models.Equipment,
                as: "equipments",
            },
            {
                model: models.CostCenter,
                as: "cost_centers",
            },
        ],
    }

    const data = await pagination(models.FuncLocation, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const transaction = await sequelize.transaction()

    try {
        const [functionalLocation, created] = await models.FuncLocation.upsert(
            {
                func_loc: payload.func_loc,
                func_loc_description: payload.func_loc_description,
                plngrp_plant: 'PMDR-' + payload.plngrp_plant,
                objid_work_center: payload.objid_work_center,
                cost_center: payload.cost_center,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return functionalLocation
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
