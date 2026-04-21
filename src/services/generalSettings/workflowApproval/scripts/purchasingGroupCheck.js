const models = require("../../../../models")

exports.woSampang = async (req, source) => {
    const orders = await models.Order.findOne({
        where: {
            order_code: source[0].order_code,
        },
        include: [
            {
                model: models.OrderComponent,
                as: "order_components",
                include: [
                    {
                        model: models.EuMaterial,
                        as: "eu_materials",
                    }
                ]
            },
        ],
    })

    for(const c of orders.order_components) {
        const user = await models.User.findOne({
                        where: { user_code: source[0].ordered_for },
                        include: {
                            model: models.Departement,
                            as: "departements",
                        }
                    })

        if (c.eu_materials.purchasing_group == user.departements.purchasing_group) {
            await models.TWorkflow.update(
                {
                    next_step: 'WF722-S944'
                },
                {
                    where: {key: source[0].order_code}
                }
            )

            return "update_step";
        }
    }
}

exports.woTanjung = async (req, source) => {
    const orders = await models.Order.findOne({
        where: {
            order_code: source[0].order_code,
        },
        include: [
            {
                model: models.OrderComponent,
                as: "order_components",
                include: [
                    {
                        model: models.EuMaterial,
                        as: "eu_materials",
                    }
                ]
            },
        ],
    })

    for(const c of orders.order_components) {
        const user = await models.User.findOne({
                        where: { user_code: source[0].ordered_for },
                        include: {
                            model: models.Departement,
                            as: "departements",
                        }
                    })

        if (c.eu_materials.purchasing_group == user.departements.purchasing_group) {
            await models.TWorkflow.update(
                {
                    next_step: 'WF722-S944T'
                },
                {
                    where: {key: source[0].order_code}
                }
            )
            
            return "update_step";
        }
    }
}

exports.expSampang = async (req, source) => {
    
}

exports.expTanjung = async (req, source) => {
    
}