import type { Request, Response } from 'express';

import { logger } from '@/lib/winston';
import config from '@/config';
import User, { IUser } from '@/models/user'
import { genUserName } from '@/utils/index'

type UserData = Pick<IUser, 'email' | 'password' | 'role'>;

export const register = async (req: Request, res: Response): Promise<void> => {
    const { email, password, role } = req.body as UserData;

    try {
        const username = genUserName();
        const newUser = await User.create({
            username,
            email,
            password,
            role,
        });
        res.status(201).json({
            user: {
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
            },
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

