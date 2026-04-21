const {DataTypes} = require("sequelize")
const {sequelize} = require("../config/database")
const auditService = require("../services/auditService")

const Client = sequelize.define(
    "Client",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            unique: true,
        },
        code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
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
        timestamps: true,
        tableName: "clients",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (client, options) => {
                const audit = options.auditContext;

                const data = {
                    action: "Create",
                    model: "Client",
                    model_id: client.id,
                    old_values: "{}",
                    new_values: JSON.stringify(client.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },
            beforeUpdate: (client, options) => {
                client._auditOldValues = {...client._previousDataValues};
            },
            afterUpdate: async (client, options) => {
                const audit = options.auditContext;

                const data = {
                    action: "Update",
                    model: "Client",
                    model_id: client.id,
                    old_values: JSON.stringify(client._auditOldValues),
                    new_values: JSON.stringify(client.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },
            beforeDestroy: (client, options) => {
                client._auditOldValues = {...client.dataValues};
            },

            afterDestroy: async (client, options) => {
                const audit = options.auditContext;

                const data = {
                    action: "Delete",
                    model: "Client",
                    model_id: client.id,
                    old_values: JSON.stringify(client._auditOldValues),
                    new_values: "{}", // delete tidak punya new values
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },
        }
    }
)

Client.associate = (models) => {
    Client.hasMany(models.Company, {
        foreignKey: "client",
        sourceKey: "code",
    });
    Client.hasMany(models.ProfitCenter, {
        foreignKey: "client",
        sourceKey: "code",
    });
}

module.exports = Client
