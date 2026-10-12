import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import type { CorsOptions } from 'cors';
import compression from "compression";

import config from "@/config";
import limiter from '@/lib/express_rate_limit';
import { connectToDatabase, disconnectFromDatabase } from '@/lib/mongoose';
import { logger } from '@/lib/winston'

const app = express();

const corsOptions: CorsOptions = {
    origin(origin, callback) {
        if (config.NODE_ENV == 'development' || !origin || config.WHITELIST_ORIGINS.includes(origin)) {
            callback(null, true)
        } else {
            callback(new Error(`CORS error: ${origin} is not allowed by CORS`), false);
        }
        logger.error(`CORS error: ${origin} is not allowed by CORS`);
    }
}

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
    compression({
        threshold: 1024 // Only compress responses larger than 1KB
    })
)

app.use(helmet()); // Use Helmet to enhance security by setting various HTTP Headers.
app.use(limiter); // apply rate limitting middleware to prevent excessive requests and enhance security

(async () => {
    try {
        await connectToDatabase();
        app.listen(config.PORT, () => {
            const address = server.address();
            const port = typeof address === "object" && address ? address.port : config.PORT;
            logger.info(`The server started at port: ${port}`);
        });
    } catch (error) {
        logger.error('Failed to start the server', error);

        if(config.NODE_ENV === 'production') {
            process.exit(1);
        }
    }
})();

const server = app.listen(config.PORT, () => {
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : config.PORT;
    logger.info(`The server started at port: ${port}`);
});

const handleServerShutdown = async () => {
    try {
        await disconnectFromDatabase();
        logger.info("SERVER SHUTDOWN!")
        process.exit(0)
    } catch (error) {
        logger.info('Error happen during server shutdown', error);
    }
}

process.on('SIGTRM', handleServerShutdown)
process.on('SIGINT', handleServerShutdown)