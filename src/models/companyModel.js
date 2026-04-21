const {DataTypes} = require("sequelize");
const {sequelize} = require("../config/database");
const auditService = require("../services/auditService");

const Company = sequelize.define(
    "Company",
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
        code: {
            type: DataTypes.STRING,
            allowNull: false,
            primaryKey: true,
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
        tableName: "companies",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (company, options) => {
                const audit = options.auditContext;

                const data = {
                    action: "Create",
                    model: "Company",
                    model_id: company.id,
                    old_values: "{}",
                    new_values: JSON.stringify(company.toJSON()),
                    transaction: options.transaction,
                };
                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },
            beforeUpdate: (company, options) => {
                company._auditOldValues = {...company._previousDataValues};
            },
            afterUpdate: async (company, options) => {
                const audit = options.auditContext;

                const data = {
                    action: "Update",
                    model: "Company",
                    model_id: company.id,
                    old_values: JSON.stringify(company._auditOldValues),
                    new_values: JSON.stringify(company.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },
            beforeDestroy: (company, options) => {
                company._auditOldValues = {...company.dataValues};
            },

            afterDestroy: async (company, options) => {
                const audit = options.auditContext;
                const data = {
                    action: "Delete",
                    model: "Company",
                    model_id: company.id,
                    old_values: JSON.stringify(company._auditOldValues),
                    new_values: "{}", // delete tidak punya new values
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },
        }
    }
);

Company.associate = (models) => {
    Company.belongsTo(models.Client, {
        as:"client_detail",
        foreignKey: "client",
        targetKey: "code",
    });
}

module.exports = Company;
