const { Op, where } = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const { sequelize } = require("../../config/database")

exports.get = async (req) => {
    const { material_number, colloquial } = req.query
    const whereClause = {}

    if (material_number) {
        whereClause.material_number = { [Op.iLike]: `%${material_number}%` }
    }

    if (colloquial) {
        whereClause.colloquial = { [Op.iLike]: `%${colloquial}%` }
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.EuColloquial, query, req)

    return data
}

exports.createOrUpdate = async (req) => {
    const {
        id,
        material_number,
        colloquial,
    } = req.body

    var data = {}
    const transaction = await sequelize.transaction()
    try {
        data = {
            material_number: material_number,
            colloquial: colloquial,
            created_by:req.user.user_code,
            updated_by:req.user.user_code
        }
        if(id){
            data.id = id
        }
        const [euColloquial, created] = await models.EuColloquial.upsert(
            data,
            { transaction, req, models }
        )

        await transaction.commit()
        return euColloquial
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
