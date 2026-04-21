const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const ItemNameImage = sequelize.define(
    "ItemNameImage",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false,
        },
        inc: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "item_names",
                key: "inc",
            },
        },
        image: {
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
        timestamps: true,
        tableName: "item_name_images",
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (image, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "ItemNameImage",
                    model_id: image.id,
                    old_values: "{}",
                    new_values: JSON.stringify(image.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (image) => {
                image._auditOldValues = { ...image._previousDataValues };
            },

            afterUpdate: async (image, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "ItemNameImage",
                    model_id: image.id,
                    old_values: JSON.stringify(image._auditOldValues),
                    new_values: JSON.stringify(image.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (image) => {
                image._auditOldValues = { ...image.dataValues };
            },

            afterDestroy: async (image, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "ItemNameImage",
                    model_id: image.id,
                    old_values: JSON.stringify(image._auditOldValues),
                    new_values: "{}",
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },
        },
    }
);

// =================================
// ASSOCIATIONS
// =================================
ItemNameImage.associate = (models) => {
    ItemNameImage.belongsTo(models.ItemName, {
        as: "item_name_detail",
        foreignKey: "inc",
        targetKey: "inc",
    });
};

module.exports = ItemNameImage;