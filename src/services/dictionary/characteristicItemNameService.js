const {Op, where} = require("sequelize");
const models = require("../../models");
const pagination = require("../../utils/pagination");
const {sequelize} = require("../../config/database");

/* =========================================================
   CHARACTERISTIC ITEM NAME
========================================================= */

exports.list = async (req) => {
    const {search, type, inc, references} = req.query;
    const where = {};

    if (type) {
        where.type = type;
    }

    if (inc) {
        if (references) {
            where[Op.or] = [
                {inc: inc},
                {inc: 'REFERENCES'}
            ];
        } else {
            where.inc = inc;
        }

    }

    if (search) {
        where[Op.or] = [
            {'$item_name_detail.item_name$': {[Op.iLike]: `%${search}%`}},
            {'$char.char_sap$': {[Op.iLike]: `%${search}%`}},
        ];
    }

    const query = {
        subQuery: false,
        where,
        include: [
            {
                model: models.ItemName,
                as: "item_name_detail",
                required: false,
            },
            {
                model: models.Characteristic,
                as: "char",
                required: false,
            }
        ],
        order:[
          ['sequence','ASC']
        ]
    };

    return pagination(models.CharacteristicItemName, query, req);
};


exports.create = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const payload = req.body;
        const code = `${payload.inc}_${payload.characteristic_code}`

        const existing = await models.CharacteristicItemName.findOne({
            where: {code: code}
        })

        if (existing) {
            const err = new Error("Combination of INC and Characteristic Code already exists");
            err.statusCode = 409;
            throw err;
        }

        const result = await models.CharacteristicItemName.create(
            {
                code: code,
                sequence: payload.sequence,
                sequence_shortdes: payload.sequence_shortdes,
                inc: payload.inc,
                characteristic_code: payload.characteristic_code,
                separator: payload.separator,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            {
                transaction,
                auditContext: {req, models},
            }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.update = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const {items} = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            const err = new Error("Items must be a non-empty array");
            err.statusCode = 400;
            throw err;
        }

        const results = [];

        for (const item of items) {
            const {
                code,
                sequence,
                sequence_shortdes,
                inc,
                characteristic_code,
                separator,
            } = item;

            if (!code) {
                const err = new Error("Each item must have a code");
                err.statusCode = 400;
                throw err;
            }

            const existing = await models.CharacteristicItemName.findOne({
                where: {code},
                transaction,
            });

            if (!existing) {
                const err = new Error(`Characteristic item name not found: ${code}`);
                err.statusCode = 404;
                throw err;
            }

            const [, updated] = await models.CharacteristicItemName.update(
                {
                    sequence,
                    sequence_shortdes,
                    inc,
                    characteristic_code,
                    separator,
                    updated_by: req.user.user_code,
                },
                {
                    where: {code},
                    individualHooks: true, // 🔑 audit per-row
                    auditContext: {req, models},
                    transaction,
                }
            );

            results.push({
                code,
                updated,
            });
        }

        await transaction.commit();
        return results;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.detail = async (req) => {
    return models.CharacteristicItemName.findOne({
        where: {id: req.params.id},
        include: [
            {
                model: models.CharacteristicItemNameValue,
                as: "characteristic_item_name_values",
                required: false,
            },
        ],
    });
};

exports.delete = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const code = req.params.id;

        await models.CharacteristicItemNameValue.destroy({
            where: {cin_code: code},
            individualHooks: true,
            auditContext: {req, models},
            transaction,
        });

        const result = await models.CharacteristicItemName.destroy({
            where: {code},
            individualHooks: true,
            auditContext: {req, models},
            transaction,
        });

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

/* =========================================================
   CHARACTERISTIC ITEM NAME VALUE
========================================================= */

exports.listValues = async (req) => {
    const {search, filter, characteristic_code} = req.query;

    const whereClause = {};
    const include = [
        {
            model: models.Abbreviation,
            as: "abbreviation_detail",
            required: false,
            where: search ? {
                    [Op.or]: [
                        {code: {[Op.iLike]: `%${search}%`}},
                        {description: {[Op.iLike]: `%${search}%`}},
                    ],
                }
                : undefined,
        },
        {
            model: models.EuCharacteristicValue,
            as: "eu_char_values",
        },
    ];

    if (filter) {
        if (filter === "empty") {
            whereClause.abbreviation = null;
        }
        // else if(filter === "zero") {
        //     whereClause.approved = 0;
        // }
    }

    if (search) {
        whereClause[Op.or] = [
            {characteristic_value: {[Op.iLike]: `%${search}%`}},
            {abbreviation: {[Op.iLike]: `%${search}%`}},
        ];
    }
    whereClause.characteristic_code = characteristic_code;

    const query = {
        where: whereClause,
        include: include
    };

    return await pagination(models.CharacteristicItemNameValue, query, req);
};

exports.createValue = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const payload = req.body;

        const cinExists = await models.CharacteristicItemName.findOne({
            where: {code: payload.cin_code},
            transaction,
        });

        if (!cinExists) {
            const err = new Error("Characteristic item name not found");
            err.statusCode = 404;
            throw err;
        }

        const result = await models.CharacteristicItemNameValue.create(
            {
                cinv_code: `${payload.cin_code}-${generateUniqueCode()}`,
                // cin_code: payload.cin_code,
                characteristic_value: payload.characteristic_value,
                characteristic_code:cinExists.characteristic_code,
                abbreviation: payload.abbreviation ?? null,
                approved: payload.approved ?? 0,
                created_by: req.user.user_code,
                updated_by: req.user.user_code,
            },
            {
                transaction,
                auditContext: {req, models},
            }
        );

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.updateValue = async (req) => {
    const transaction = await sequelize.transaction();

    try {
        const {values} = req.body;

        if (!Array.isArray(values) || values.length === 0) {
            const err = new Error("Items must be a non-empty array");
            err.statusCode = 400;
            throw err;
        }

        const results = [];

        for (const item of values) {
            const {id, characteristic_value, abbreviation, approved} = item;

            if (!id) {
                const err = new Error("Each item must have an id");
                err.statusCode = 400;
                throw err;
            }

            const [, updated] = await models.CharacteristicItemNameValue.update(
                {
                    characteristic_value,
                    abbreviation: abbreviation ?? null,
                    approved,
                    updated_by: req.user.user_code,
                },
                {
                    where: {id},
                    individualHooks: true, // 🔑 audit jalan
                    auditContext: {req, models},
                    transaction,
                }
            );

            results.push({
                id,
                updated,
            });
        }

        await transaction.commit();
        return results;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.deleteValue = async (req) => {
    const transaction = await sequelize.transaction();
    try {
        const result = await models.CharacteristicItemNameValue.destroy({
            where: {id: req.params.id},
            individualHooks: true,
            auditContext: {req, models},
            transaction,
        });

        await transaction.commit();
        return result;
    } catch (error) {
        await transaction.rollback();
        throw error
    }
};

exports.detailValue = async (req) => {
    try {
        const where = {}
        if(req.params.id){
            where.id = req.params.id;
        } else if(req.params.code){
            where.cinv_code = req.params.code;
        }

        if (!where || Object.keys(where).length === 0) {
            return null;
        }

        return await models.CharacteristicItemNameValue.findOne({
            where: where,
        });

    } catch (error) {
        throw error
    }
};

exports.updateAbbrev = async (req, data) => {
    const transaction = await sequelize.transaction();
    try {
        await models.CharacteristicItemNameValue.update(
            {
                abbreviation:data.abbreviation,
                updated_by: req.user.user_code,
            },
            {
                where: {id:data.id},
                transaction,
                individualHooks: true,
                auditContext: {req, models},
            }
        );
        await transaction.commit();
        return true;
    } catch (e) {
        await transaction.rollback();
        throw e
    }

};

function generateUniqueCode() {
    const characters = "0123456789"
    let randomString = ""

    for (let i = 0; i < 7; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length)
        randomString += characters[randomIndex]
    }
    return `${randomString}`
}
