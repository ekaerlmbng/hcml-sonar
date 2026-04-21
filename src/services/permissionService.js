const { Op, where } = require("sequelize")
const models = require("../models")

exports.getAllPermision = async () => {
    return await models.Menu.findAll({
        include: [
            {
                model: models.SubMenu,
                as: "sub_menus",
                attributes: ["id", "sub_menu_code", "sub_menu_name", "status"],
                include: [
                    {
                        model: models.Permission,
                        as: "permissions",
                        attributes: [
                            "id",
                            "permission_code",
                            "permission_name",
                        ],
                    },
                ],
            },
        ],
        distinct: true,
    })
}
