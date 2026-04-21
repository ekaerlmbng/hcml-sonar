const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const CharacteristicItemName = sequelize.define(
    "CharacteristicItemName",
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
        sequence: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        sequence_shortdes: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        inc: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "ItemName",
                key: "inc",
            },
        },
        characteristic_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Characteristic",
                key: "code",
            },
        },
        separator: {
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
        tableName: "characteristic_item_names",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (characteristicItemName, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "CharacteristicItemName",
                    model_id: characteristicItemName.id,
                    old_values: "{}",
                    new_values: JSON.stringify(characteristicItemName.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (characteristicItemName) => {
                characteristicItemName._auditOldValues = { ...characteristicItemName._previousDataValues };
            },

            afterUpdate: async (characteristicItemName, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "CharacteristicItemName",
                    model_id: characteristicItemName.id,
                    old_values: JSON.stringify(characteristicItemName._auditOldValues),
                    new_values: JSON.stringify(characteristicItemName.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (characteristicItemName) => {
                characteristicItemName._auditOldValues = { ...characteristicItemName.dataValues };
            },

            afterDestroy: async (characteristicItemName, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "CharacteristicItemName",
                    model_id: characteristicItemName.id,
                    old_values: JSON.stringify(characteristicItemName._auditOldValues),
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
CharacteristicItemName.associate = (models) => {
    CharacteristicItemName.belongsTo(models.Characteristic, {
        as: "char",
        foreignKey: "characteristic_code",
        targetKey: "code",
    });
    CharacteristicItemName.belongsTo(models.ItemName, {
        as: "item_name_detail",
        foreignKey: "inc",
        targetKey: "inc",
        constraints: false, // 🔑 PENTING
    });
    CharacteristicItemName.hasMany(models.CharacteristicItemNameValue, {
        as: "characteristic_item_name_values",
        foreignKey: "cin_code",
        sourceKey: "code",
    });
    CharacteristicItemName.hasMany(models.CatEmcrItemCharacteristicValue, {
        as: "cat_characteristic_values",
        foreignKey: "cin_code",
        sourceKey: "code",
    });
};


module.exports = CharacteristicItemName;
