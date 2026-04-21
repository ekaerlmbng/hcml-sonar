const axios = require('axios');
const FormData = require('form-data');

async function uploadBinary(req, fields = []) {
    try {
        const results = {};

        for (const field of fields) {
            const files = req.files?.[field];

            if (!files) continue;

            results[field] = [];
            for (const file of files) {

                const response = await axios.post(
                    'https://auto.hcml.co.id/webhook/invimart-upload',
                    file.buffer,
                    {
                        headers: {
                            'Content-Type': file.mimetype || 'application/octet-stream',
                            'x-api-key': 'a9B2vE4-logistic-pQ7xM1wZ5rY0',
                        },
                        maxBodyLength: Infinity,
                    }
                );
                response.data[0].mimetype = file.mimetype
                results[field].push(response.data[0]);
            }
        }

        return results;
    } catch (error) {
        console.error('Upload error:', error.response?.data || error.message);
        throw error;
    }
}

async function streamFile(url) {
    const response = await axios.get(url, {
        responseType: 'stream', // ✅ sekarang kebaca
        maxRedirects: 5,
        headers: {
            'User-Agent': 'Mozilla/5.0',
            'Accept': '*/*',
            'x-api-key': 'a9B2vE4-logistic-pQ7xM1wZ5rY0', // optional
        },
    });

    return {
        stream: response.data,
        mimeType: response.headers['content-type'] || 'application/octet-stream',
    };
}

module.exports = { uploadBinary, streamFile };