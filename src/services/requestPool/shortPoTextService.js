const {Op} = require("sequelize");
const models = require("../../models");

class ShortPoTextService {
    /**
     * Generate PO Text
     */
    async poTextGenerate(key, type = "eu") {
        const MAX_LENGTH = 132;

        let description = {};
        let characteristicValues = [];
        let itemName = "";

        // ===============================
        // GET DATA
        // ===============================
        if (type === "eu") {
            const euMaterial = await models.EuMaterial.findOne({
                where: {material_number: key},
                include: [
                    {
                        model: models.ItemName,
                        as: "item_name_detail"
                    },
                    {
                        model: models.EuCharacteristicValue,
                        as: "eu_char_values",
                        include: [
                            {
                                model: models.CharacteristicItemNameValue,
                                as: "char_item_value",
                                include: [
                                    {
                                        model: models.Characteristic,
                                        as: "char",
                                    }
                                ]
                            },
                            {
                                model: models.CharacteristicItemName,
                                as: "characteristic_item_name",
                            }
                        ]
                    }
                ]
            });

            if (!euMaterial) return "";

            itemName = euMaterial.item_name_detail.item_name;
            characteristicValues = euMaterial.eu_char_values;
        }

        if (type === "mcr") {
            const emcrItem = await models.EmcrItem.findOne({
                where: {mcr_item_code: key},
                include: [
                    {
                        model: models.ItemName,
                        as: "cat_item_name_detail"
                    },
                    {
                        model: models.CatEmcrItemCharacteristicValue,
                        as: "cat_item_value",
                        include: [
                            {
                                model: models.CharacteristicItemNameValue,
                                as: "char_item_value",
                                include: [
                                    {
                                        model: models.Characteristic,
                                        as: "char",
                                    }
                                ]
                            },
                            {
                                model: models.CharacteristicItemName,
                                as: "characteristic_item_name",
                            }
                        ]
                    }
                ]
            });

            if (!emcrItem) return "";

            itemName = emcrItem.cat_item_name_detail.item_name;
            characteristicValues = emcrItem.cat_item_value;
        }

        if (!characteristicValues || characteristicValues.length === 0) {
            return itemName;
        }

        // ===============================
        // GROUP BY SEQUENCE
        // ===============================
        for (const cv of characteristicValues) {
            if(cv.cin_code.startsWith("REFERENCES")) continue;

            const cinv = cv.char_item_value;
            if (!cinv || cinv.view === "unchecked") continue;

            const char = cinv.char;
            if (!char) continue;

            const cin = cv.characteristic_item_name;
            if (!cin) continue;

            const seq = cin.sequence;
            if (!cin.sequence) continue;

            const label = (char.characteristic + " ".repeat(30)).slice(0, 30);
            const value = cinv.characteristic_value?.trim() || "";

            if (!description[seq]) {
                description[seq] = {
                    label,
                    values: [value],
                    sequence: cin.sequence
                };
            } else {
                description[seq].values.push(value);
            }
        }

        // ===============================
        // SORT
        // ===============================
        const sortedKeys = Object.keys(description).sort((a, b) => description[a].sequence - description[b].sequence);

        // ===============================
        // HITUNG MAX LABEL WIDTH
        // ===============================
        let maxLabelLength = 0;
        for (const k of sortedKeys) {
            const labelLength = description[k].label.length;
            if (labelLength > maxLabelLength) {
                maxLabelLength = labelLength;
            }
        }

        // ===============================
        // BUILD BODY LINES
        // ===============================
        let bodyLines = [];
        let prevLabel = null;

        for (const k of sortedKeys) {
            const {label, values} = description[k];
            values.forEach((val, index) => {
                const prefix = (index === 0) ? label : " ".repeat(30);
                const fullLine = prefix + ": " + val;
                bodyLines.push(...wrapTo132(fullLine, 132));
            });
        }

        // ===============================
        // HITUNG PANJANG TERPANJANG BODY
        // ===============================
        let maxLineLength = 0;
        for (const line of bodyLines) {
            if (line.length > maxLineLength) {
                maxLineLength = line.length;
            }
        }

        const cleanItemName = itemName.trim();
        const minHeaderLength = cleanItemName.length + 8;

        if (maxLineLength < minHeaderLength) {
            maxLineLength = minHeaderLength;
        }

        maxLineLength = Math.min(maxLineLength, 132);

        const totalEquals = maxLineLength - cleanItemName.length - 2;
        const leftEquals = Math.floor(totalEquals / 2);
        const rightEquals = totalEquals - leftEquals;

        const header = "=== "+cleanItemName+" ==="

        let finalText = header + "\n\n" + bodyLines.join("\n");

        return finalText;
    }

    /**
     * Generate Short Text (max 40 char)
     */
    async shortTextGenerate(key, type = "eu") {
        let text = "";
        let characteristicValues = [];

        if (type === "eu") {
            const euMaterial = await models.EuMaterial.findOne({
                where: {material_number: key},
                include: [
                    {
                        model: models.ItemName,
                        as: "item_name_detail",
                    },
                    {
                        model: models.EuCharacteristicValue,
                        as: "eu_char_values",
                        include: [
                            {
                                model: models.CharacteristicItemNameValue,
                                as: "char_item_value",
                                include: [
                                    {
                                        model: models.Characteristic,
                                        as: "char",
                                    }
                                ]
                            },
                            {
                                model: models.CharacteristicItemName,
                                as: "characteristic_item_name",
                            }
                        ]
                    }
                ],
            });
            if (!euMaterial) return "";

            text += `${euMaterial.item_name_detail.short_name.toUpperCase()}:`;
            characteristicValues = euMaterial.eu_char_values;
        }
        if (type === "mcr") {
            const emcrItem = await models.EmcrItem.findOne({
                where: {mcr_item_code: key},
                include: [
                    {
                        model: models.ItemName,
                        as: "cat_item_name_detail",
                    },
                    {
                        model: models.CatEmcrItemCharacteristicValue,
                        as: "cat_item_value",
                        include: [
                            {
                                model: models.CharacteristicItemNameValue,
                                as: "char_item_value",
                                include: [
                                    {
                                        model: models.Characteristic,
                                        as: "char",
                                    },
                                ],
                            },
                            {
                                model: models.CharacteristicItemName,
                                as: "characteristic_item_name",
                            },
                        ],
                    },

                ],
            });

            if (!emcrItem) return "";

            text += `${emcrItem.cat_item_name_detail.short_name.toUpperCase()}:`;
            characteristicValues = emcrItem.cat_item_value;
        }

        if (!characteristicValues) return text;
        const shortTextMap = {};
        let lastSeparator = "";

        for (const cv of characteristicValues) {
            if(cv.cin_code.startsWith("REFERENCES")) continue;

            const cinv = cv.char_item_value;
            if (!cinv || cinv.view === "unchecked") continue;

            const char = cinv.char;
            if (!char) continue;

            const cin = cv.characteristic_item_name
            if (!cin) continue;

            const seq = cin.sequence_shortdes;

            if (!seq) continue;

            if (cinv.abbreviation) {
                shortTextMap[seq] = {
                    abbreviation: cinv.abbreviation,
                    separator: cin.separator,
                };
            } else {
                shortTextMap[seq] = {
                    abbreviation: cinv.characteristic_value,
                    separator: cin.separator,
                };
            }
        }

        const sortedKeys = Object.keys(shortTextMap)
            .map(Number)
            .sort((a, b) => a - b);

        for (const k of sortedKeys) {
            const {abbreviation, separator} = shortTextMap[k];

            if ((text + abbreviation).length <= 40) {
                lastSeparator = separator;
                text += abbreviation + separator;
            }
        }

        return text.endsWith(lastSeparator)
            ? text.slice(0, -lastSeparator.length)
            : text;
    }

    async longDescriptionGenerate(key, type = "eu") {
        let text = "";
        let characteristicValues = [];

        if (type === "eu") {
            const euMaterial = await models.EuMaterial.findOne({
                where: {material_number: key},
                include: [
                    {
                        model: models.ItemName,
                        as: "item_name_detail",
                    },
                    {
                        model: models.CatEmcrItemCharacteristicValue,
                        as: "cat_item_value",
                        include: [
                            {
                                model: models.CharacteristicItemNameValue,
                                as: "char_item_value",
                                include: [
                                    {
                                        model: models.Characteristic,
                                        as: "char",
                                    },
                                ],
                            },
                            {
                                model: models.CharacteristicItemName,
                                as: "characteristic_item_name",
                            },
                        ],
                    },

                ],
            });

            if (!euMaterial) return "";

            text += `${euMaterial.itemName.short_name.toUpperCase()}:`;
            characteristicValues = euMaterial.euMaterialCharacteristicValue;
        }

        if (type === "mcr") {
            const emcrItem = await models.EmcrItem.findOne({
                where: {mcr_item_code: key},
                include: [
                    {
                        model: models.ItemName,
                        as: "cat_item_name_detail",
                    },
                    {
                        model: models.CatEmcrItemCharacteristicValue,
                        as: "cat_item_value",
                        include: [
                            {
                                model: models.CharacteristicItemNameValue,
                                as: "char_item_value",
                                include: [
                                    {
                                        model: models.Characteristic,
                                        as: "char",
                                    },
                                ],
                            },
                            {
                                model: models.CharacteristicItemName,
                                as: "characteristic_item_name",
                            },
                        ],
                    },

                ],
            });

            if (!emcrItem) return "";

            text += `=== ${emcrItem.cat_item_name_detail.short_name.toUpperCase()} ===`;
            characteristicValues = emcrItem.cat_item_value;
        }

        const filteredValues = characteristicValues
            .filter(value => {
                if (value.cin_code?.startsWith("REFERENCES")) return false;
                if (!value.char_item_value) return false;
                if (value.char_item_value.view === "unchecked") return false;
                if (!value.characteristic_item_name?.sequence) return false;
                if (!value.cinv_code) return false;

                return true;
            })
            .sort((a, b) => {
                return a.characteristic_item_name.sequence - b.characteristic_item_name.sequence;
            });

        let longdes = "";
        filteredValues.forEach(value => {
            if(!value.cin_code.startsWith("REFERENCES")){
                if (value.cinv_code !== "" && value.cinv_code !== null && value.cinv_code !== undefined && value.view !== "unchecked") {
                    let characteristicValue = value.char_item_value
                    longdes += `${characteristicValue.characteristic_value}; `;
                }
            }
        });

        // remove last "; "
        const substr = longdes.slice(0, -2);

        return `${text}\n${substr}`;
    }
}

// ===============================
// WRAP HELPER (MAX 132)
// ===============================
function wrapTo132(text, maxLength) {
    const lines = [];

    for (let i = 0; i < text.length; i += maxLength) {
        lines.push(text.slice(i, i + maxLength));
    }

    return lines;
}

module.exports = new ShortPoTextService();
