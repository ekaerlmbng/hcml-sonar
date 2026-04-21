const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const CatEmcrItemCharacteristicValue = sequelize.define(
    "CatEmcrItemCharacteristicValue",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false,
        },

        mcr_item_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        cin_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        cinv_code: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        view: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        kimap: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        is_multiple: {
            type: DataTypes.STRING(255),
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
        tableName: "cat_emcr_item_characteristic_values",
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
                        model: "CatEmcrItemCharacteristicValue",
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
                        model: "CatEmcrItemCharacteristicValue",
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
                        model: "CatEmcrItemCharacteristicValue",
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

CatEmcrItemCharacteristicValue.associate = (models) => {
    // EMCR Item
    CatEmcrItemCharacteristicValue.belongsTo(models.EmcrItem, {
        as: "emcr_item",
        foreignKey: "mcr_item_code",
        targetKey: "mcr_item_code",
    });

    // Characteristic Item Name
    CatEmcrItemCharacteristicValue.belongsTo(models.CharacteristicItemName, {
        as: "characteristic_item_name",
        foreignKey: "cin_code",
        targetKey: "code",
    });

    // Characteristic Item Name Value (optional)
    CatEmcrItemCharacteristicValue.belongsTo(models.CharacteristicItemNameValue, {
        as: "char_item_value",
        foreignKey: "cinv_code",
        targetKey: "cinv_code",
    });
};

module.exports = CatEmcrItemCharacteristicValue;
