const axios = require("axios");
exports.postSAP = async (connection, url, params, authSapData= {username: "", password: ""}) => {
    try {
        const result = await axios.post(
            `http://${connection.ashost}:${connection.saprouter}/${url}?sap-client=${connection.client}`,
            params,
            {
                auth: {
                    username: authSapData.username,
                    password: authSapData.password,
                },
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                }
            }
        )
        return result.data
    } catch (e) {
        return e.message;
    }
}