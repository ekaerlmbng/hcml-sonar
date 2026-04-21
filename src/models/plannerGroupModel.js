const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const PlannerGroup = sequelize.define(
    "PlannerGroup",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        plngrp_plant: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        plant_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Plant",
                key: "plant",
            },
        },
        planner_group: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        planner_group_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        created_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        updated_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
    },
    {
        timestamps: true,
        tableName: "planner_groups",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (plannerGroup, options) => {
                const data = {
                    action: "Create",
                    model: "PlannerGroup",
                    model_id: plannerGroup.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(plannerGroup.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (plannerGroup, options) => {
                const data = {
                    action: "Update",
                    model: "PlannerGroup",
                    model_id: plannerGroup.id,
                    old_values: JSON.stringify(
                        plannerGroup._previousDataValues
                    ),
                    new_values: JSON.stringify(plannerGroup.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (plannerGroup, options) => {
                const data = {
                    action: "Delete",
                    model: "PlannerGroup",
                    model_id: plannerGroup.id,
                    old_values: JSON.stringify(plannerGroup.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newPlannerGroup, options) => {
                const { plngrp_plant } = newPlannerGroup

                const existingPlannerGroup =
                    await options.models.PlannerGroup.findOne({
                        where: { plngrp_plant: plngrp_plant },
                        transaction: options.transaction,
                    })

                const action = existingPlannerGroup ? "Update" : "Create"

                const oldValues = existingPlannerGroup
                    ? existingPlannerGroup.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (plannerGroup, options) => {
                const [newPlannerGroup] = plannerGroup
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPlannerGroup.toJSON()
                const modelId = newPlannerGroup.id

                const data = {
                    action: action,
                    model: "PlannerGroup",
                    model_id: modelId,
                    old_values: JSON.stringify(oldValues),
                    new_values: JSON.stringify(newValues),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
        }
    }
)

PlannerGroup.associate = (models) => {
    PlannerGroup.hasMany(models.FuncLocation, {
        foreignKey: "plngrp_plant",
        as: "func_locations",
    })
}

module.exports = PlannerGroup
