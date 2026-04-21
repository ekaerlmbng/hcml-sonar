const models = require("../../../models");
const { sequelize } = require("../../../config/database");
const otherDB = require("../../../utils/otherDB");

function chunkArray(arr, size) {
    const result = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

exports.getMaterial = async (req) => {
    console.log("get material start");

    try {
        // === 1. Get inv_materials ===
        const dataMaterial = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_materials`,
            process.env.DB_MATERIAL
        );
        let material = {};
        for (let i of dataMaterial) {
            material[i.material_number] = i;
        }

        // === 2. Get inv_material_longtext ===
        const dataMaterialLongText = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_material_longtext`,
            process.env.DB_MATERIAL
        );
        for (let i of dataMaterialLongText) {
            if (!material[i.material_number]["long_text"]) {
                material[i.material_number]["long_text"] = i.text_line;
            } else {
                material[i.material_number]["long_text"] += `\n${i.text_line}`;
            }
        }

        // === 3. Upsert into eu_materials (batch) ===
        for (const batch of chunkArray(Object.values(material), 1000)) {
            const transaction = await sequelize.transaction();
            try {
                for (let item of batch) {
                    await models.EuMaterial.upsert(
                        {
                            material_number: item.material_number,
                            uom_sap: item.uom_sap,
                            short_description: item.short_description,
                            long_description: item.long_text || null,
                            uom: item.uom,
                            material_group:
                                item.material_group === "0"
                                    ? null
                                    : item.material_group,
                            source_type: "sap",
                            condition: "new",
                            category: "Inventory",
                            created_by: "123456",
                            updated_by: "123456",
                        },
                        { transaction, req, models }
                    );
                }
                await transaction.commit();
            } catch (err) {
                await transaction.rollback();
                throw err;
            }
        }

        // === 4. inv_material_plants (update EuMaterial + upsert EuPlant) ===
        const dataEuPlants = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_material_plants`,
            process.env.DB_MATERIAL
        );
        for (const batch of chunkArray(dataEuPlants, 1000)) {
            const transaction = await sequelize.transaction();
            try {
                for (let item of batch) {
                    await models.EuMaterial.update(
                        {
                            purchasing_group:
                                item.purchasing_group === "0"
                                    ? null
                                    : item.purchasing_group,
                        },
                        {
                            where: { material_number: item.material_number },
                        },
                        { transaction, req, models }
                    );

                    await models.EuPlant.upsert(
                        {
                            material_number: item.material_number,
                            safety_stock: 0,
                            mrp_type:
                                item.mrp_type != "0" ? item.mrp_type : null,
                            plant: item.plant,
                            eu_plant_code: `${item.material_number}-${item.plant}`,
                        },
                        { transaction, req, models }
                    );
                }
                await transaction.commit();
            } catch (err) {
                await transaction.rollback();
                throw err;
            }
        }

        // === 5. inv_material_valuations (update EuPlant) ===
        const dataEuPlantsValuation = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_material_valuations`,
            process.env.DB_MATERIAL
        );
        for (const batch of chunkArray(dataEuPlantsValuation, 1000)) {
            const transaction = await sequelize.transaction();
            try {
                for (const a of batch) {
                    await models.EuPlant.update(
                        {
                            valuation_type: a.valuation_type,
                        },
                        {
                            where: {
                                eu_plant_code: `${a.material_number}-${a.plant}`,
                            },
                        },
                        { transaction, req, models }
                    );
                }
                await transaction.commit();
            } catch (err) {
                await transaction.rollback();
                throw err;
            }
        }

        // === 6. inv_material_locations (upsert EuLocation) ===
        const dataEuLocation = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_material_locations`,
            process.env.DB_MATERIAL
        );
        for (const batch of chunkArray(dataEuLocation, 1000)) {
            const transaction = await sequelize.transaction();
            try {
                for (const b of batch) {
                    if(b.storage_location != ""){
                        await models.EuLocation.upsert(
                            {
                                eu_location_code: `${b.material_number}-${b.plant}-${b.storage_location}`,
                                material_number: b.material_number,
                                plant_location:
                                    b.plant + "-" + b.storage_location,
                                storage_bin: b.storage_bin,
                            },
                            { transaction, req, models }
                        );
                    }
                }
                await transaction.commit();
            } catch (err) {
                await transaction.rollback();
                throw err;
            }
        }

        console.log("get material end");
    } catch (error) {
        throw new Error(error.message);
    }
};
