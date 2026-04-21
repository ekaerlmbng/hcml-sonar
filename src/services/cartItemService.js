const { Op, where } = require("sequelize")
const models = require("../models")
const {sequelize} = require("../config/database");

exports.add = async (req) => {
    const transaction = await sequelize.transaction()
    let cartItem = {}
    try {
        const existCartItem = await models.CartItem.findOne({
            where: {
                cart_code:req.body.cart_code,
                material_number:req.body.material_number
            },
            include: {
                model: models.EuMaterial,
                as: "eu_materials",
                include: {
                    model: models.EuLocation,
                    as: "eu_locations",
                },
            },
        })

        const euLocation = await models.EuLocation.findOne({
            where: {
                id:req.body.eu_location,
                material_number:req.body.material_number
            },
        })

        const quantity = req.body.quantity+((existCartItem) ? existCartItem.quantity : 0)

        if(quantity > euLocation.soh){
            const err = new Error("Failed to add item: out of stock");
            err.statusCode = 422;
            throw err;
        }

        if(existCartItem){
            [updated, cartItem] = await models.CartItem.update({
                cart_code:req.body.cart_code,
                material_number:req.body.material_number,
                quantity:req.body.quantity+existCartItem.quantity
            },{
                where: { id: existCartItem.id },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                existCartItem,
                models,
            });
        } else {
            cartItem = await models.CartItem.create({
                cart_code:req.body.cart_code,
                material_number:req.body.material_number,
                quantity:req.body.quantity
            },{ transaction, req, models });
        }

        await transaction.commit()
        return cartItem
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.update = async (req) => {
    const transaction = await sequelize.transaction()
    const cartItem = await models.CartItem.findByPk(req.params.id);
    if (cartItem) {
        try {
            const [updated, result] = await models.CartItem.update({
                cart_code:req.body.cart_code,
                material_number:req.body.material_number,
                quantity:req.body.quantity
            },{
                where: { id: req.params.id },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                cartItem,
                models,
            });
            await transaction.commit()
            return result
        } catch (error) {
            await transaction.rollback()
            throw error
        }
    }
}

exports.delete = async (req) => {
    const id = req.params.id
    const transaction = await sequelize.transaction()
    try {
        const deleted = await models.CartItem.destroy({
            where: { id },
            transaction,
            individualHooks: true,
            req,
            models,
        })
        if (deleted === 0) {
            const err = new Error("Cart item not found or already deleted");
            err.statusCode = 404;
            throw err;
        }
        await transaction.commit()
        return deleted
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}

exports.show = async (req) => {
    try {
        return await models.CartItem.findAll({
            where: {
                cart_code: req.body.cart_code
            },
            include: {
                model: models.EuMaterial,
                as: "eu_materials",
                include: [
                    {
                        model: models.EuMaterialImage,
                        as: "eu_material_images",
                    },
                    {
                        model: models.EuPlant,
                        as: "eu_plants",
                        include: [
                            {
                                model: models.Plant,
                                as: "plants",
                            },
                        ],
                    },
                    {
                        model: models.EuLocation,
                        as: "eu_locations",
                        include: [
                            {
                                model: models.PlantLocation,
                                as: "plant_locations",
                            },
                        ],
                    },
                ],
            },
        });
    } catch (error) {
        throw error
    }
}
