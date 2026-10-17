import type { Request, Response } from 'express';

import { generateAccessToken, generateRefreshToken } from '@/lib/jwt';
import { logger } from '@/lib/winston';
import config from '@/config';
import User, { IUser } from '@/models/user';
import Token from '@/models/token';
import { genUserName } from '@/utils/index';

type UserData = Pick<IUser, 'email' | 'password' | 'role'>;

const register = async (req: Request, res: Response): Promise<void> => {
    const { email, password, role } = req.body as UserData;

    if (role === 'admin' && !config.WHITELIST_ADMINS_MAIL.includes(email)) {
        res.status(403).json({
            code: 'AuthorizationError',
            message: 'You cannot register as an admin',
        })
        logger.warn(`User with email ${email} try to register as an admin but not in the whitelist.`)
        return;
    }

    try {
        const username = genUserName();
        const newUser = await User.create({
            username,
            email,
            password,
            role,
        });

        const accessToken = generateAccessToken(newUser._id);
        const refreshToken = generateRefreshToken(newUser._id);

        await Token.create({ token: refreshToken, userId: newUser._id});
        logger.info('Refresh token created for user', {
            userId: newUser._id,
            token: refreshToken,
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === 'production',
            sameSite: 'strict'
        })

        res.status(201).json({
            user: {
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
            },
            accessToken
        });
        logger.info('User registered successfully', {
            username: newUser.username,
            email: newUser.email,
            role: newUser.role,
        });
    } catch (error) {
        res.status(500).json({
            code: 'ServerError',
            message: 'Internal Server error',
            error: error
        });
        logger.error('Error during user registration.');
    }
}

export default register;