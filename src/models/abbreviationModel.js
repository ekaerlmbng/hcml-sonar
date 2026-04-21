const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const Abbreviation = sequelize.define(
    "Abbreviation",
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
        description: {
            type: DataTypes.STRING(255),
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
        tableName: "abbreviations",
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (abbreviation, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "Abbreviation",
                    model_id: abbreviation.id,
                    old_values: "{}",
                    new_values: JSON.stringify(abbreviation.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (abbreviation) => {
                abbreviation._auditOldValues = { ...abbreviation._previousDataValues };
            },

            afterUpdate: async (abbreviation, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "Abbreviation",
                    model_id: abbreviation.id,
                    old_values: JSON.stringify(abbreviation._auditOldValues),
                    new_values: JSON.stringify(abbreviation.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (abbreviation) => {
                abbreviation._auditOldValues = { ...abbreviation.dataValues };
            },

            afterDestroy: async (abbreviation, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "Abbreviation",
                    model_id: abbreviation.id,
                    old_values: JSON.stringify(abbreviation._auditOldValues),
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
Abbreviation.associate = (models) => {
    Abbreviation.hasMany(models.CharacteristicItemNameValue, {
        as: "characteristic_item_name_values",
        foreignKey: "abbreviation",
        sourceKey: "code",
    });
};

module.exports = Abbreviation;
