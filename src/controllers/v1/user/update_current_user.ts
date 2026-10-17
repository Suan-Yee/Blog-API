import { logger } from '@/lib/winston';
import User from '@/models/user';
import { matchedData } from 'express-validator';
import { Error as MongooseError, mongo } from 'mongoose';
import type { Request, Response } from 'express';

type UserUpdate = Partial<Record<
    'username' | 'email' | 'password' | 'first_name' | 'last_name' |
    'website' | 'facebook' | 'instagram' | 'linkedin' | 'x' | 'youtube',
    string
>>;

const updateCurrentUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const updates = matchedData<UserUpdate>(req, { locations: ['body'] });
        const user = await User.findById(req.userId).select('-__v').exec();

        if (!user) {
            res.status(404).json({
                code: 'NotFound',
                message: 'User not found',
            });
            return;
        }

        if (updates.username !== undefined) user.username = updates.username;
        if (updates.email !== undefined) user.email = updates.email;
        if (updates.password !== undefined) user.password = updates.password;
        if (updates.first_name !== undefined) user.firstName = updates.first_name;
        if (updates.last_name !== undefined) user.lastName = updates.last_name;

        const socialFields = ['website', 'facebook', 'instagram', 'linkedin', 'x', 'youtube'] as const;
        for (const field of socialFields) {
            if (updates[field] !== undefined) {
                user.set(`socialLinks.${field}`, updates[field]);
            }
        }

        await user.save();

        const { password, __v, ...userData } = user.toObject();
        logger.info('Update user successfully', user);
        res.status(200).json({ user: userData });
    } catch (err) {
        if (err instanceof mongo.MongoServerError && err.code === 11000) {
            res.status(409).json({
                code: 'Conflict',
                message: 'Username or email is already in use',
            });
            return;
        }

        if (err instanceof MongooseError.ValidationError) {
            res.status(400).json({
                code: 'ValidationError',
                message: 'Invalid user data',
            });
            return;
        }

        res.status(500).json({
            code: 'ServerError',
            message: 'Internal server error',
        });
        logger.error('Error while updating current user', err);
    }
};

export default updateCurrentUser;
