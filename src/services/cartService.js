const { Op, where } = require("sequelize")
const models = require("../models")
const { sequelize } = require("../config/database")
const generateCode = require("../helpers/generateCode")

exports.getByUser = async (user, payload) => {
    try {
        return await models.Cart.findOne({
            where: {
                user_code: user.user_code,
                status: 'active'
            },
            include: {
                model: models.CartItem,
                as: "cart_items",
                include: {
                    model: models.EuMaterial,
                    as: "eu_materials",
                    include: [
                        {
                            model: models.EuMaterialImage,
                            as: "eu_material_images",
                        },
                        {
                            model: models.EuLocation,
                            as: "eu_locations",
                        },
                    ],
                }
            },
        });
    } catch (error) {
        throw error
    }
}

exports.add = async (req) => {
    const transaction = await sequelize.transaction()
    try {
        const cart = await models.Cart.create({
            cart_code:`CT-${generateCode.getCode()}`,
            user_code: req.user.user_code,
            status:"active"
        },{ transaction, req, models });

        await transaction.commit()
        return cart
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
