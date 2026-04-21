const { validationResult } = require('express-validator');
const { fail } = require('../utils/response');

const validate = async (req, res, next) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) {
        return next();
    }

    fail(res, 400, "Validation error", errors.array());
};

module.exports = validate;