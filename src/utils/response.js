exports.success = async (res, code, message, data) => {
    const response = {
        code: code,
        status: "success",
        message: message,
        data: data
    }

    res.status(code).json(response);
};

exports.fail = async (res, code, message, data) => {
    const response = {
        code: code,
        status: "failed",
        message: message,
        data: data
    }

    res.status(code).json(response);
}