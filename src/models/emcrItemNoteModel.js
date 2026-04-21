const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const EmcrItemNote = sequelize.define(
    "EmcrItemNote",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },

        mcr_item_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "emcr_items",
                key: "mcr_item_code",
            },
        },

        notes: {
            type: DataTypes.TEXT,
            allowNull: false,
        },

        created_by: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        updated_by: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
    },
    {
        tableName: "emcr_item_notes",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (record, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Create",
                        model: "EmcrItemNote",
                        model_id: record.id,
                        old_values: "{}",
                        new_values: JSON.stringify(record.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeUpdate: (record) => {
                record._auditOldValues = { ...record._previousDataValues };
            },

            afterUpdate: async (record, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Update",
                        model: "EmcrItemNote",
                        model_id: record.id,
                        old_values: JSON.stringify(record._auditOldValues),
                        new_values: JSON.stringify(record.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeDestroy: (record) => {
                record._auditOldValues = { ...record.dataValues };
            },

            afterDestroy: async (record, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Delete",
                        model: "EmcrItemNote",
                        model_id: record.id,
                        old_values: JSON.stringify(record._auditOldValues),
                        new_values: "{}",
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },
        },
    }
);

/* =========================================================
   ASSOCIATIONS
========================================================= */

EmcrItemNote.associate = (models) => {
    // → emcr_items
    EmcrItemNote.belongsTo(models.EmcrItem, {
        as: "emcr_item",
        foreignKey: "mcr_item_code",
        targetKey: "mcr_item_code",
    });
    EmcrItemNote.belongsTo(models.User, {
        as: "users",
        foreignKey: "created_by",
        targetKey: "user_code",
    });
};

module.exports = EmcrItemNote;
