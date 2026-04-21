const transactionLogService = require("../../../transactionLogService");

exports.receipt = async (req, source) => {
    const orders = await models.Order.findOne({
        where: {
            order_code: source[0].order_code,
        },
        include: [
            {
                model: models.OrderComponent,
                as: "order_components",
            },
        ],
    })

    for(const c of orders.order_components) {
        // Insert into transaction log for history material
        req.body = {
            log_code: 'HM',
            log_type: 'material_movement',
            log_key: c.material_number,
            message: 'The material has been successfully received in the warehouse.',
            note: '',
            result: 'receipt'
        }
        await transactionLogService.create(req)
    }
}