const { body } = require("express-validator");

const uploadFileValidator = [
    body("link")
        .optional()
        .isString()
        .withMessage("Original filename must be a string")
        .custom((value) => {
            try {
                new URL(value);
                return true;
            } catch {
                throw new Error("link must be a valid URL");
            }
        }),

    // 🔹 validasi custom: file ATAU link
    body().custom((_, { req }) => {
        const hasFile = req.files && req.files.length > 0;
        const hasLink = !!req.body.link;

        if (!hasFile && !hasLink) {
            throw new Error("File or link is required");
        }

        if (hasFile && hasLink) {
            throw new Error("Upload either file or link, not both");
        }

        return true;
    })
];

module.exports = {
    uploadFileValidator,
};
