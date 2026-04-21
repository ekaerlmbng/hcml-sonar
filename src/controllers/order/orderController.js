const validate = require("../../middlewares/validationMiddleware")
const orderService = require("../../services/order/orderService")
const {
    orderComponentValidator,
    orderComponentUpdateValidator,
    orderValidator,
    orderComponentUpsertValidator,
    orderOperationUpsertValidator,
    orderSettlementUpsertValidator,
    createOrUpdateOrder,
} = require("../../validators/orderValidator")
const { success, fail } = require("../../utils/response")

exports.addComponent = [
    orderComponentValidator,
    validate,
    async (req, res, next) => {
        try {
            const { order_code } = req.query
            let order = null
            if (!order_code || order_code == "") {
                order = await orderService.getByUser(req.user)
                if (!order) {
                    order = await orderService.createOrder(req)
                }
            } else {
                order = await orderService.getOrderByCode(order_code)
                if (!order) {
                    const err = new Error("order not found");
                    err.statusCode = 404;
                    throw err;
                }
            }

            const orderComponent = await orderService.addComponent(req, order)
            success(res, 200, "add item cart successfully", orderComponent)
        } catch (error) {
            next(error)
        }
    },
]

exports.showComponent = async (req, res, next) => {
    try {
        const { order_code } = req.query
        let orderComponent = {}
        let order = null
        if (!order_code || order_code == "") {
            order = await orderService.getByUser(req.user)
        } else {
            req.params.code = order_code
            order = await orderService.getOrder(req)
        }

        if (order) {
            req.body.order_code = order.order_code
            orderComponent = await orderService.showComponent(req)
        }
        success(res, 200, "cart items retrieved successfully", orderComponent)
    } catch (error) {
        next(error)
    }
}

exports.updateComponent = [
    orderComponentUpdateValidator,
    validate,
    async (req, res, next) => {
        try {
            const orderComponent = await orderService.updateComponent(req)
            success(res, 200, "add item cart successfully", orderComponent)
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteComponent = async (req, res, next) => {
    try {
        await orderService.deleteComponent(req)
        success(res, 200, "delete item cart successfully")
    } catch (error) {
        next(error)
    }
}

exports.createOrder = [
    orderValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await orderService.createOrder(req)
            success(res, 200, "order created successfully", result)
        } catch (error) {
            next(error)
        }
    },
]

exports.listOrder = async (req, res, next) => {
    try {
        const result = await orderService.listOrder(req)
        success(res, 200, "order retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getOpenOrder = async (req, res, next) => {
    try {
        let order = await orderService.getByUser(req.user)

        if (!order) {
            order = await orderService.createOrder(req)
        }
        req.params.code = order.order_code
        const result = await orderService.getOrder(req)
        success(res, 200, "order retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getOrder = async (req, res, next) => {
    try {
        const result = await orderService.getOrder(req)
        success(res, 200, "order retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.updateOrder = [
    orderValidator,
    validate,
    async (req, res, next) => {
        try {
            const type = req.body.type
            const result = await orderService.updateOrder(req)
            const message = (type === 'save') ? 'saved in draft' : (type === 'create') ? 'created' : 'updated'
            success(res, 200, `order ${message} successfully`, result)
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteOrderComponent = async (req, res, next) => {
    try {
        await orderService.deleteOrderComponent(req)
        success(res, 200, "order component deleted successfully", null)
    } catch (error) {
        next(error)
    }
}

exports.createOrUpdateComponent = [
    orderComponentUpsertValidator,
    validate,
    async (req, res, next) => {
        try {
            const orderComponent = await orderService.createOrUpdateComponent(
                req
            )
            success(
                res,
                200,
                "craete or update order component successfully",
                orderComponent
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.createOrUpdateOperation = [
    orderOperationUpsertValidator,
    validate,
    async (req, res, next) => {
        try {
            const orderComponent = await orderService.createOrUpdateOperation(
                req
            )
            success(
                res,
                200,
                "craete or update order component successfully",
                orderComponent
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.createOrUpdateSettlement = [
    orderSettlementUpsertValidator,
    validate,
    async (req, res, next) => {
        try {
            const orderComponent = await orderService.createOrUpdateSettlement(
                req
            )
            success(
                res,
                200,
                "craete or update order component successfully",
                orderComponent
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.createOrUpdateOrder = [
    createOrUpdateOrder,
    validate,
    async (req, res, next) => {
        try {
            const orderComponent = await orderService.createOrUpdateOrder(req)
            success(
                res,
                200,
                "craete or update order component successfully",
                orderComponent
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteOrderDraft = async (req, res, next) => {
     try {
         const result = await orderService.deleteOrderDraft(req)
         success(res, 200, result.message, null)
     } catch (error) {
         next(error)
     }
 }

exports.getSummaryOrder = async (req, res, next) => {
    try {
        const result = await orderService.getSummaryOrder(req)
        success(res, 200, "Success get summary order", result)
    } catch (error) {
        next(error)
    }
}

exports.tracking = async (req, res, next) => {
    try {
        const result = await orderService.tracking(req)
        success(res, 200, "Success get summary order", result)
    } catch (error) {
        next(error)
    }
}

exports.nextApproval = async (req, res, next) => {
    try {
        const result = await orderService.nextApproval(req)
        success(res, 200, "Get all approval retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}
