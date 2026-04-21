const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const ItemName = sequelize.define(
    "ItemName",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            unique: true,
            allowNull: false,
        },
        client: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "clients",
                key: "code",
            },
        },
        inc: {
            type: DataTypes.STRING,
            allowNull: false,
            primaryKey: true,
        },
        item_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        short_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        definition_eng: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        definition_ind: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        class_group: {
            type: DataTypes.STRING,
            allowNull: true,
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
        tableName: "item_names",
        createdAt: "created_at",
        updatedAt: "updated_at",

        // Jika ingin audit seperti Company, siapkan hook template
        hooks: {
            afterCreate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "ItemName",
                    model_id: item.id,
                    old_values: "{}",
                    new_values: JSON.stringify(item.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (item, options) => {
                item._auditOldValues = { ...item._previousDataValues };
            },

            afterUpdate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "ItemName",
                    model_id: item.id,
                    old_values: JSON.stringify(item._auditOldValues),
                    new_values: JSON.stringify(item.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (item) => {
                item._auditOldValues = { ...item.dataValues };
            },

            afterDestroy: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "ItemName",
                    model_id: item.id,
                    old_values: JSON.stringify(item._auditOldValues),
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
ItemName.associate = (models) => {
    ItemName.belongsTo(models.Client, {
        as: "client_detail",
        foreignKey: "client",
        targetKey: "code",
    });
    ItemName.hasMany(models.ItemNameMaterialType, {
        as: "material_types",
        sourceKey: "inc",
        foreignKey: "inc",
    });
    ItemName.hasMany(models.ItemNameMaterialGroup, {
        as: "material_groups",
        sourceKey: "inc",
        foreignKey: "inc",
    });
    ItemName.hasMany(models.ItemNameImage, {
        as: "images",
        sourceKey: "inc",
        foreignKey: "inc",
    });
    ItemName.hasMany(models.ItemNameColloquial, {
        as: "colloquials",
        sourceKey: "inc",
        foreignKey: "inc",
    });
    ItemName.hasMany(models.CharacteristicItemName, {
        as: "characteristic_item_names",
        foreignKey: "inc",
        sourceKey: "inc",
        constraints: false,
    });
};

module.exports = ItemName;
