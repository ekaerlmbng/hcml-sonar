const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const SourceType = sequelize.define(
    "SourceType",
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
        tableName: "source_types",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (sourceType, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "SourceType",
                    model_id: sourceType.id,
                    old_values: "{}",
                    new_values: JSON.stringify(sourceType.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },

            beforeUpdate: (sourceType) => {
                sourceType._auditOldValues = {
                    ...sourceType._previousDataValues,
                };
            },

            afterUpdate: async (sourceType, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "SourceType",
                    model_id: sourceType.id,
                    old_values: JSON.stringify(sourceType._auditOldValues),
                    new_values: JSON.stringify(sourceType.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },

            beforeDestroy: (sourceType) => {
                sourceType._auditOldValues = { ...sourceType.dataValues };
            },

            afterDestroy: async (sourceType, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "SourceType",
                    model_id: sourceType.id,
                    old_values: JSON.stringify(sourceType._auditOldValues),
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

module.exports = SourceType;
