const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const CharacteristicItemNameValue = sequelize.define(
    "CharacteristicItemNameValue",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            unique: true,
        },
        cinv_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            primaryKey: true,
        },
        cin_code: {
            type: DataTypes.STRING(255),
            allowNull: true,
            references: {
                model: "CharacteristicItemName",
                key: "code",
            },
        },
        characteristic_value: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        abbreviation: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        approved: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        created_by: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        updated_by: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        characteristic_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "Characteristic",
                key: "code",
            },
        },
    },
    {
        tableName: "characteristic_item_name_values",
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
                        model: "CharacteristicItemNameValue",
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
                        model: "CharacteristicItemNameValue",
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
                        model: "CharacteristicItemNameValue",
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

CharacteristicItemNameValue.associate = (models) => {
    CharacteristicItemNameValue.belongsTo(models.CharacteristicItemName, {
        as: "charItemName",
        foreignKey: "cin_code",
        targetKey: "code",
    });
    CharacteristicItemNameValue.belongsTo(models.Abbreviation, {
        as: "abbreviation_detail",
        foreignKey: "abbreviation",
        targetKey: "code",
    });
    CharacteristicItemNameValue.hasMany(models.CatEmcrItemCharacteristicValue, {
        as: "cat_characteristic_values",
        foreignKey: "cinv_code",
        sourceKey: "cinv_code",
    });
    CharacteristicItemNameValue.hasMany(models.EuCharacteristicValue, {
        as: "eu_char_values",
        foreignKey: "cinv_code",
        sourceKey: "cinv_code",
    });
    CharacteristicItemNameValue.belongsTo(models.Characteristic, {
        as: "char",
        foreignKey: "characteristic_code",
        sourceKey: "code",
    });
};

module.exports = CharacteristicItemNameValue;
