/**
 * Generate random code
 * @param {number} length - panjang code
 * @param {"number" | "letter" | "alphanumeric"} type
 * @returns {string}
 */
const generateCode = (length = 6, type = "alphanumeric") => {
    let chars = "";

    switch (type) {
        case "number":
            chars = "0123456789";
            break;
        case "letter":
            chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            break;
        case "alphanumeric":
        default:
            chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            break;
    }

    let result = "";
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        result += chars[randomIndex];
    }

    return result;
};

/**
 * Shortcut helpers
 */
const generateNumberCode = (length = 6) => generateCode(length, "number");
const generateLetterCode = (length = 6) => generateCode(length, "letter");
const generateAlphaNumericCode = (length = 6) => generateCode(length, "alphanumeric");

module.exports = {
    generateCode,
    generateNumberCode,
    generateLetterCode,
    generateAlphaNumericCode,
};
