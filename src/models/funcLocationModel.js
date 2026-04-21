const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const FuncLocation = sequelize.define(
    "FuncLocation",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        func_loc: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        func_loc_description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        objid_work_center: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "MainWorkCenter",
                key: "object_id",
            },
        },
        plngrp_plant: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "PlannerGroup",
                key: "plngrp_plant",
            },
        },
        cost_center: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "CostCenter",
                key: "cost_center",
            },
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
        tableName: "func_locations",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (funcLocation, options) => {
                const data = {
                    action: "Create",
                    model: "FuncLocation",
                    model_id: funcLocation.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(funcLocation.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (funcLocation, options) => {
                const data = {
                    action: "Update",
                    model: "FuncLocation",
                    model_id: funcLocation.id,
                    old_values: JSON.stringify(
                        funcLocation._previousDataValues
                    ),
                    new_values: JSON.stringify(funcLocation.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (funcLocation, options) => {
                const data = {
                    action: "Delete",
                    model: "FuncLocation",
                    model_id: funcLocation.id,
                    old_values: JSON.stringify(funcLocation.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newFuncLocation, options) => {
                const { func_loc } = newFuncLocation

                const existingFuncLocation =
                    await options.models.FuncLocation.findOne({
                        where: { func_loc: func_loc },
                        transaction: options.transaction,
                    })

                const action = existingFuncLocation ? "Update" : "Create"

                const oldValues = existingFuncLocation
                    ? existingFuncLocation.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (funcLocation, options) => {
                const [newFuncLocation] = funcLocation
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newFuncLocation.toJSON()
                const modelId = newFuncLocation.id

                const data = {
                    action: action,
                    model: "FuncLocation",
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
        },
    }
)

FuncLocation.associate = (models) => {
    FuncLocation.hasMany(models.Equipment, {
        foreignKey: "func_loc",
        as: "equipments",
    })

    FuncLocation.belongsTo(models.PlannerGroup, {
        foreignKey: "plngrp_plant",
        as: "planner_groups",
    })

    FuncLocation.belongsTo(models.MainWorkCenter, {
        foreignKey: "objid_work_center",
        targetKey: 'object_id',
        as: "main_work_centers",
    })

    FuncLocation.belongsTo(models.CostCenter, {
        foreignKey: "cost_center",
        as: "cost_centers",
    })
}

module.exports = FuncLocation