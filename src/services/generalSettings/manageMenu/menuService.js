const models = require("../../../models")
const { sequelize } = require("../../../config/database")
const { Op } = require("sequelize")
const pagination = require("../../../utils/pagination")

exports.getAllMenu = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [{ menu_name: { [Op.iLike]: `%${search}%` } }]
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Menu, query, req)

    return data
}

exports.updateStatus = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const menu = await models.Menu.findOne(
            {
                where: {
                    menu_code: req.params.code,
                },
            },
            { transaction }
        )

        const [updated, [updatedMenu]] = await models.Menu.update(
            { status: menu.status ? "0" : "1" },
            {
                where: { menu_code: req.params.code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                menu,
                models,
            }
        )

        if (updated === 0 && !updatedMenu) {
            const err = new Error(`menu not found`);
            err.statusCode = 404;
            throw err;
        }

        await transaction.commit()

        return updatedMenu
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
