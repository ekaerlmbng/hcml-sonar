const pagination = async (model, query, req) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const offset = (page - 1) * limit;

    const result = await model.findAndCountAll({
        ...query,
        limit,
        offset,
        distinct: true,
        col: 'id',
    });

    const totalItems = Array.isArray(result.count)
        ? result.count.length
        : result.count;

    return {
        total_items: totalItems,
        total_pages: Math.ceil(totalItems / limit),
        current_pages: page,
        per_pages: limit,
        data: result.rows,
    };
};


module.exports = pagination