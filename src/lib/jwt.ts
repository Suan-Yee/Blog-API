import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';

import config from '@/config';

export const generateAccessToken = (userId: Types.ObjectId): string => {
    return jwt.sign({ userId }, config.JWT_ACCESS_TOKEN, {
        expiresIn: config.ACCESS_TOKEN_EXPIRY,
        subject: 'accessToken',
    });
};

export const generateRefreshToken = (userId: Types.ObjectId): string => {
    return jwt.sign({ userId }, config.JWT_REFRESH_TOKEN, {
        expiresIn: config.REFRESH_TOKEN_EXPIRY,
        subject: 'refreshToken',
    });
};