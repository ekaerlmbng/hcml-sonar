const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.get = async (req) => {
    const { search, exclude } = req.query
    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            {code: {[Op.iLike]: `%${search}%`}},
            {description: {[Op.iLike]: `%${search}%`}},
        ];
    }

    if(exclude) {
        whereClause.code = {
            [Op.notIn]: [
                "M", "M2", "M3", "KM", "FT", "L", "KL", "ML", "MO", "ONZ",
                "PAD", "PC", "PKT", "PLT", "PT", "QRE", "QT", "QTI", "QTU",
                "REEL", "RM", "S", "SCH", "SD", "SL", "SPL", "STK", "STP",
                "TB", "TIN", "TON", "VIA", "WEK", "YD", "YD2", "YD3", "YR",
                "GR", "KG", "IN", "IN2", "L20", "LB", "LF", "LNK"
            ]
        };
    }

    const query = {
        where: whereClause,
    }

    return await pagination(models.Uom, query, req)
}

exports.createOrUpdate = async (req) => {
    const payload = req.body
    const user = req.user
    const transaction = await sequelize.transaction()

    try {
        const [uom, created] = await models.Uom.upsert(
            {
                code: payload.code,
                description: payload.description,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            { transaction, req, models }
        )

        await transaction.commit()

        return uom
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
