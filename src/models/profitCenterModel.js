const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const ProfitCenter = sequelize.define(
    "ProfitCenter",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            unique: true,
        },
        client: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "clients",
                key: "code",
            },
        },
        code: {
            type: DataTypes.STRING,
            allowNull: false,
            primaryKey: true,
        },
        description: {
            type: DataTypes.STRING,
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
        tableName: "profit_centers",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (profitCenter, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "ProfitCenter",
                    model_id: profitCenter.id,
                    old_values: "{}",
                    new_values: JSON.stringify(profitCenter.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },

            beforeUpdate: (profitCenter) => {
                profitCenter._auditOldValues = {
                    ...profitCenter._previousDataValues,
                };
            },

            afterUpdate: async (profitCenter, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "ProfitCenter",
                    model_id: profitCenter.id,
                    old_values: JSON.stringify(profitCenter._auditOldValues),
                    new_values: JSON.stringify(profitCenter.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },

            beforeDestroy: (profitCenter) => {
                profitCenter._auditOldValues = { ...profitCenter.dataValues };
            },

            afterDestroy: async (profitCenter, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "ProfitCenter",
                    model_id: profitCenter.id,
                    old_values: JSON.stringify(profitCenter._auditOldValues),
                    new_values: "{}",
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },
        },
    }
);

// =========================
// ASSOCIATIONS
// =========================
ProfitCenter.associate = (models) => {
    ProfitCenter.belongsTo(models.Client, {
        as: "client_detail",
        foreignKey: "client",
        targetKey: "code",
    });
};

module.exports = ProfitCenter;
