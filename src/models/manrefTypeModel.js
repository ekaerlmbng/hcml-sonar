const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const ManrefType = sequelize.define(
    "ManrefType",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            unique: true,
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
        tableName: "manref_types",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (manrefType, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "ManrefType",
                    model_id: manrefType.id,
                    old_values: "{}",
                    new_values: JSON.stringify(manrefType.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },

            beforeUpdate: (manrefType) => {
                manrefType._auditOldValues = {
                    ...manrefType._previousDataValues,
                };
            },

            afterUpdate: async (manrefType, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "ManrefType",
                    model_id: manrefType.id,
                    old_values: JSON.stringify(manrefType._auditOldValues),
                    new_values: JSON.stringify(manrefType.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },

            beforeDestroy: (manrefType) => {
                manrefType._auditOldValues = { ...manrefType.dataValues };
            },

            afterDestroy: async (manrefType, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "ManrefType",
                    model_id: manrefType.id,
                    old_values: JSON.stringify(manrefType._auditOldValues),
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

module.exports = ManrefType;
