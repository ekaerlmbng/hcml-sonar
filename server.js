const express = require('express');
const app = express();
const cors = require('cors');
const { connectDB } = require('./src/config/database');
const path = require('path');
const helmet = require('helmet');
const https = require('https');
const fs = require('fs');
const rateLimit = require("express-rate-limit")

// Set up Global configuration access
require("dotenv").config()

const PORT = process.env.PORT || 8003
const indexRouter = require("./src/routes/index")
const errorHandler = require("./src/middlewares/errorHandler")

app.use(helmet());

const options = {
    key: fs.readFileSync(path.join(__dirname, 'cert/server.key')),
    cert: fs.readFileSync(path.join(__dirname, 'cert/server.cert')),
};

https.createServer(options, app).listen(PORT, () => {
    console.log(`HTTPS Server running on port ${PORT}`);
});

const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS
    ? process.env.CORS_ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : [];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        } else {
            return callback(new Error('Not allowed by CORS'));
        }
    }
}));

// Middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use("/storage", express.static(path.join(__dirname, "storage")))

// Routes
app.use("/api", indexRouter)

// Global Error Handler
app.use(errorHandler)

// Connect to DB
connectDB()

// Cron Send Mail
// cron.schedule('* * * * *', async () => {
//     const send = await sendMail.send()
//     console.log('send email cron :'+ send)
// });

// cron.schedule('0 6 * * *', async () => {
//     const send = await sendMail.reminder()
//     console.log('send email reminder :' + send)
// });

// Cron Get User
// cron.schedule('0 5 * * *', async () => {
//     // const send = await sendMail.send()
//     const userHCML = await userService.cron()
//     console.log('cron user :', userHCML)
// });

// Cron Material and PO
// cron.schedule('*/4 * * * *', async () => {
//     axios.get('http://localhost:8000/api/cronjob/material-po/9051bceea97164019d6f396f2108e834')
//         .then(response => {
//             console.log(response.data);
//         })
//         .catch(error => {
//             console.error(error);
//         });
// });

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});