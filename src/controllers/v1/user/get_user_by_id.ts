import { logger } from '@/lib/winston';
import User from '@/models/user';
import type { Request, Response } from 'express';

const getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
        const user = await User.findById(req.params.userId)
            .select('-__v')
            .lean()
            .exec();

        if (!user) {
            res.status(404).json({
                code: 'NotFound',
                message: 'User not found',
            });
            return;
        }

        res.status(200).json({ user });
    } catch (err) {
        res.status(500).json({
            code: 'ServerError',
            message: 'Internal server error',
        });
        logger.error('Error while getting user by ID', err);
    }
};

export default getUserById;
