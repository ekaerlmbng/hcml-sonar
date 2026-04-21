const { Client } = require("pg")
const userService = require("../services/userService");
const userController = require("../controllers/userController");
const models = require("../models");

exports.getOtherDB = async (query, db_name, values = []) => {
    const connectionString = `postgres://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${db_name}`
    const client = new Client({ connectionString })

    try {
        // Connect to the database
        await client.connect()

        let res;
        if (values && values.length > 0) {
            res = await client.query(query, values)
        } else {
            res = await client.query(query)
        }

        if(res.rowCount > 0){
            return res.rows
        }
        return null
    } catch (err) {
        return err
    } finally {
        await client.end()
    }
}