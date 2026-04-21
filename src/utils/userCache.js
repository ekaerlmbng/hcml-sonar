const userCache = new Map();

exports.setUserCache = async function (key, value) {
    userCache.set(key, value);
}

exports.getUserCache = async function (key) {
    return userCache.get(key);
}

exports.deleteUserCache = async function (key) {
    userCache.delete(key);
}
