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

export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, config.JWT_ACCESS_TOKEN);
}

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, config.JWT_REFRESH_TOKEN);
}