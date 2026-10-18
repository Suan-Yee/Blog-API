import dotenv from "dotenv";
import type ms from 'ms';

dotenv.config();

const config = {
    PORT: Number(process.env.PORT || 3000),
    NODE_ENV: process.env.NODE_ENV,
    WHITELIST_ORIGINS: [''],
    MONGO_URI: process.env.MONGO_URI,
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
    JWT_ACCESS_TOKEN: process.env.JWT_ACCESS_TOKEN!,
    JWT_REFRESH_TOKEN: process.env.JWT_REFRESH_TOKEN!,
    ACCESS_TOKEN_EXPIRY: process.env.ACCESS_TOKEN_EXPIRY as ms.StringValue,
    REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRY as ms.StringValue,
    WHITELIST_ADMINS_MAIL: [''],
    DEFAULT_RES_LIMIT: 10,
    DEFAULT_RES_OFFSET: 0,
    CLOUDINARY_NAME: process.env.CLOUDINARY_NAME!,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY!,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET!,
};

export default config;
