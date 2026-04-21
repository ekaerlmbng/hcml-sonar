const models = require("../../../models")
const { sequelize } = require("../../../config/database")
const {Op} = require("sequelize");
const pagination = require("../../../utils/pagination");

exports.getAllSubMenu = async (req) => {
    const { search } = req.query

    const whereClause = {}

    if (search) {
        whereClause[Op.or] = [
            { sub_menu_name: { [Op.iLike]: `%${search}%` } },
            {'$menus.menu_name$': {[Op.iLike]: `%${search}%`}}
        ]
    }

    const query = {
        where: whereClause,
        include: {
            model: models.Menu,
            as: "menus",
            attributes: ["menu_code", "menu_name"],
        },
    }

    const data = await pagination(models.SubMenu, query, req)

    return data
}

exports.updateStatus = async (req) => {
    const transaction = await sequelize.transaction()

    try {
        const sub_menu = await models.SubMenu.findOne(
            {
                where: {
                    sub_menu_code: req.params.code,
                },
            },
            { transaction }
        )

        const [updated, [updatedSubMenu]] = await models.SubMenu.update(
            { status: sub_menu.status ? "0" : "1" },
            {
                where: { sub_menu_code: req.params.code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                subMenu: sub_menu,
                models,
            }
        )

        if (updated === 0 && !updatedSubMenu) {
            const err = new Error(`sub menu not found`);
            err.statusCode = 404;
            throw err;
        }

        await transaction.commit()

        return updatedSubMenu
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
