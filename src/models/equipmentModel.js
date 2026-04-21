const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Equipment = sequelize.define(
    "Equipment",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        equipment: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        equipment_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        func_loc: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "FuncLocation",
                key: "func_loc",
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
        tableName: "equipments",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (equipment, options) => {
                const data = {
                    action: "Create",
                    model: "Equipment",
                    model_id: equipment.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(equipment.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (equipment, options) => {
                const data = {
                    action: "Update",
                    model: "Equipment",
                    model_id: equipment.id,
                    old_values: JSON.stringify(
                        equipment._previousDataValues
                    ),
                    new_values: JSON.stringify(equipment.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (equipment, options) => {
                const data = {
                    action: "Delete",
                    model: "Equipment",
                    model_id: equipment.id,
                    old_values: JSON.stringify(equipment.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newEquipment, options) => {
                const { equipment } = newEquipment

                const existingEquipment =
                    await options.models.Equipment.findOne({
                        where: { equipment: equipment },
                        transaction: options.transaction,
                    })

                const action = existingEquipment ? "Update" : "Create"

                const oldValues = existingEquipment
                    ? existingEquipment.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (equipment, options) => {
                const [newEquipment] = equipment
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newEquipment.toJSON()
                const modelId = newEquipment.id

                const data = {
                    action: action,
                    model: "Equipment",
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

Equipment.associate = (models) => {
    Equipment.belongsTo(models.FuncLocation, {
        foreignKey: "func_loc",
        as: "func_locations",
    })
}

module.exports = Equipment
