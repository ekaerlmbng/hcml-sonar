const { body } = require('express-validator');

const updateValidator = (code) => {
    if(code === 'maximum-file'){
        body('file_size').isNumeric().withMessage('file size is required')
    }
};

module.exports = {
    updateValidator,
};
