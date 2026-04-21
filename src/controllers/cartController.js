const validate = require("../middlewares/validationMiddleware")
const cartService = require('../services/cartService')
const cartItemService = require('../services/cartItemService')
const { success, fail } = require("../utils/response")

exports.add = async (req, res, next) => {
    try {
        let cart = await cartService.getByUser(req.user)
        if(!cart){
            cart = await cartService.add(req)
        }
        req.body.cart_code = cart.cart_code
        const cartItem = await cartItemService.add(req)
        success(res, 200, "add item cart successfully", cartItem)
    } catch (error) {
        next(error)
    }
}

exports.update = async (req, res, next) => {
    try {
        const cartItem = await cartItemService.update(req)
        success(res, 200, "update item cart successfully", cartItem)
    } catch (error) {
        next(error)
    }
}

exports.delete = async (req, res, next) => {
    try {
        const cartItem = await cartItemService.delete(req)
        success(res, 200, "delete item cart successfully")
    } catch (error) {
        next(error)
    }
}

exports.show = async (req, res, next) => {
    try {
        let cartItem = {}
        const cart = await cartService.getByUser(req.user)
        if(cart){
            req.body.cart_code = cart.cart_code
            cartItem = await cartItemService.show(req)
        }
        success(res, 200, "cart items retrieved successfully", cartItem)
    } catch (error) {
        next(error)
    }
}