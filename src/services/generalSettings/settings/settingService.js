const models = require("../../../models")
const { sequelize } = require("../../../config/database")
const path = require("path")
const fs = require("fs")

exports.getByCode = async (code) => {
    return await models.GeneralSetting.findOne({
        where: {
            code: code,
        },
    })
}

exports.update = async (req) => {
    const transaction = await sequelize.transaction()
    try {
        const setting = await models.GeneralSetting.findOne(
            {
                where: {
                    code: req.params.code,
                },
            },
            { transaction }
        )
        if (!setting) {
            const err = new Error(`settings not found`);
            err.statusCode = 404;
            throw err;
        }
        
        // Jika setting memiliki file sebelumnya, hapus file lama
        const settingData = JSON.parse(setting.data)
        if (settingData && settingData.files) {
            for(let filePath of settingData.files) {
                const oldFile = path.join(
                    __dirname,
                    `../../../../storage/${filePath}`
                )
                // Menghapus file jika ada
                fs.existsSync(oldFile) && fs.unlinkSync(oldFile)
            }
        }
        
        // Update setting dengan data baru
        const [updated, [updatedSetting]] = await models.GeneralSetting.update(
            { data: JSON.stringify(req.body) },
            {
                where: { code: req.params.code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                setting,
                models,
            }
        )
        if (updated === 0 && !updatedSetting) {
            const err = new Error(`settings not found`);
            err.statusCode = 404;
            throw err;
        }
        await transaction.commit()
        return updatedSetting
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()
        
        // Jika ada file yang diupload, hapus file-file tersebut
        if (req.body && req.body.files) {
            for(const filePath of req.body.files) {
                const file = path.join(
                    __dirname,
                    `../../../../storage/${filePath}`
                )
                // Menghapus file jika ada
                fs.existsSync(file) && fs.unlinkSync(file)
            }
        }
        
        throw new Error("Failed to update settings: " + error.message)
    }
}

exports.getKurs = async (req) => {
    const result = await models.GeneralSetting.findOne({
        where: {
            code: 'kurs-usd',
        },
    })
    let kurs = result.data
    const updatedAt = new Date(result.updated_at);
    const now = new Date();

    const diffMs = now - updatedAt;
    const diffHours = diffMs / (1000 * 60 * 60);

    if(diffHours > 12) {
        try {
            const apiKey = '6ee8227f5cba401abfebfaa84aadb955';
            const response = await fetch(`https://api.currencyfreaks.com/v2.0/rates/latest?apikey=${apiKey}`);
            const resultKurs = await response.json();

            const updateData = {
                "IDR":resultKurs.rates.IDR,
                "date":resultKurs.date
            }

            await models.GeneralSetting.update(
                {
                    data: JSON.stringify(updateData),
                    updated_at:now
                },
                {
                    where: {
                        code: 'kurs-usd',
                    },
                })

            result.data = updateData
            result.updated_at = now
        } catch (error) {
            return error.message;
        }
    } else {
        result.data = JSON.parse(result.data)
    }

    return result
}