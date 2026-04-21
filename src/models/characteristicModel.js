const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const Characteristic = sequelize.define(
    "Characteristic",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            primaryKey: true,
        },
        characteristic: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        char_sap: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        single_or_multiple: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        free_text: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        },
        created_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        updated_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "characteristics",
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "Characteristic",
                    model_id: item.id,
                    old_values: "{}",
                    new_values: JSON.stringify(item.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (item) => {
                item._auditOldValues = { ...item._previousDataValues };
            },

            afterUpdate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "Characteristic",
                    model_id: item.id,
                    old_values: JSON.stringify(item._auditOldValues),
                    new_values: JSON.stringify(item.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (item) => {
                item._auditOldValues = { ...item.dataValues };
            },

            afterDestroy: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "Characteristic",
                    model_id: item.id,
                    old_values: JSON.stringify(item._auditOldValues),
                    new_values: "{}",
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },
        },
    }
);

// =========================
// ASSOCIATIONS
// =========================
Characteristic.associate = (models) => {
    Characteristic.hasMany(models.CharacteristicItemName, {
        as: "characteristic_item_names",
        foreignKey: "characteristic_code",
        sourceKey: "code",
    });
    Characteristic.hasMany(models.CharacteristicItemNameValue, {
        as: "characteristic_item_name_values",
        foreignKey: "characteristic_code",
        sourceKey: "code",
    });
};

module.exports = Characteristic;
