const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const MainWorkCenter = sequelize.define(
    "MainWorkCenter",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        object_id: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false,
        },
        main_work_center: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        main_work_center_desc: {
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
        tableName: "main_work_centers",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (mainWorkCenter, options) => {
                const data = {
                    action: "Create",
                    model: "MainWorkCenter",
                    model_id: mainWorkCenter.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(mainWorkCenter.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (mainWorkCenter, options) => {
                const data = {
                    action: "Update",
                    model: "MainWorkCenter",
                    model_id: mainWorkCenter.id,
                    old_values: JSON.stringify(
                        mainWorkCenter._previousDataValues
                    ),
                    new_values: JSON.stringify(mainWorkCenter.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (mainWorkCenter, options) => {
                const data = {
                    action: "Delete",
                    model: "MainWorkCenter",
                    model_id: mainWorkCenter.id,
                    old_values: JSON.stringify(mainWorkCenter.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newMainWorkCenter, options) => {
                const { main_work_center } = newMainWorkCenter

                const existingMainWorkCenter =
                    await options.models.MainWorkCenter.findOne({
                        where: { main_work_center: main_work_center },
                        transaction: options.transaction,
                    })

                const action = existingMainWorkCenter ? "Update" : "Create"

                const oldValues = existingMainWorkCenter
                    ? existingMainWorkCenter.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (mainWorkCenter, options) => {
                const [newMainWorkCenter] = mainWorkCenter
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newMainWorkCenter.toJSON()
                const modelId = newMainWorkCenter.id

                const data = {
                    action: action,
                    model: "MainWorkCenter",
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

MainWorkCenter.associate = (models) => {
    MainWorkCenter.hasMany(models.FuncLocation, {
        foreignKey: "objid_work_center",
        sourceKey: 'object_id',
        as: "main_work_centers",
    })
}

module.exports = MainWorkCenter