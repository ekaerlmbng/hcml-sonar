const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const CatEmcrItemLocation = sequelize.define(
    "CatEmcrItemLocation",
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

        plant_location: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "plant_locations",
                key: "plant_location",
            },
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
        tableName: "cat_emcr_item_locations",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (value, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Create",
                        model: "CatEmcrItemLocation",
                        model_id: value.id,
                        old_values: "{}",
                        new_values: JSON.stringify(value.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeUpdate: (value) => {
                value._auditOldValues = { ...value._previousDataValues };
            },

            afterUpdate: async (value, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Update",
                        model: "CatEmcrItemLocation",
                        model_id: value.id,
                        old_values: JSON.stringify(value._auditOldValues),
                        new_values: JSON.stringify(value.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeDestroy: (value) => {
                value._auditOldValues = { ...value.dataValues };
            },

            afterDestroy: async (value, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Delete",
                        model: "CatEmcrItemLocation",
                        model_id: value.id,
                        old_values: JSON.stringify(value._auditOldValues),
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

CatEmcrItemLocation.associate = (models) => {
    CatEmcrItemLocation.belongsTo(models.EmcrItem, {
        as: "emcr_item",
        foreignKey: "mcr_item_code",
        targetKey: "mcr_item_code",
    });

    CatEmcrItemLocation.belongsTo(models.PlantLocation, {
        as: "plant_location_detail",
        foreignKey: "plant_location",
        targetKey: "plant_location",
    });
};

module.exports = CatEmcrItemLocation;
