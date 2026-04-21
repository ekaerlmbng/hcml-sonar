const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const EmcrItemManufacturerModel = sequelize.define(
    "EmcrItemManufacturer",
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

        manufacture: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "manufactures",
                key: "manufacture_code",
            },
        },

        manufacture_ref: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        manufacture_part_number: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        valid_from: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        valid_to: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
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
        tableName: "emcr_item_manufacturers",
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
                        model: "EmcrItemManufacturer",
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
                        model: "EmcrItemManufacturer",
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
                        model: "EmcrItemManufacturer",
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

EmcrItemManufacturerModel.associate = (models) => {
    // → emcr_items
    EmcrItemManufacturerModel.belongsTo(models.EmcrItem, {
        as: "emcr_item",
        foreignKey: "mcr_item_code",
        targetKey: "mcr_item_code",
    });

    // → manufactures
    EmcrItemManufacturerModel.belongsTo(models.Manufactur, {
        as: "manufacture_detail",
        foreignKey: "manufacture",
        targetKey: "manufacture_code",
    });
};

module.exports = EmcrItemManufacturerModel;
