const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const CatEmcrItemManufacturer = sequelize.define(
    "CatEmcrItemManufacturer",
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

        mpn_number: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        spn: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        valid_from: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        valid_to: {
            type: DataTypes.STRING,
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
        tableName: "cat_emcr_item_manufacturers",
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
                        model: "CatEmcrItemManufacturer",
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
                        model: "CatEmcrItemManufacturer",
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
                        model: "CatEmcrItemManufacturer",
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

CatEmcrItemManufacturer.associate = (models) => {
    // → emcr_items
    CatEmcrItemManufacturer.belongsTo(models.EmcrItem, {
        as: "emcr_item",
        foreignKey: "mcr_item_code",
        targetKey: "mcr_item_code",
    });

    // → manufactures
    CatEmcrItemManufacturer.belongsTo(models.Manufactur, {
        as: "manufacture_detail",
        foreignKey: "manufacture",
        targetKey: "manufacture_code",
    });
};

module.exports = CatEmcrItemManufacturer;
