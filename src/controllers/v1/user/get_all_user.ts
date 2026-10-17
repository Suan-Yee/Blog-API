import { logger } from '@/lib/winston';
import type { Request, Response } from 'express';
import User from '@/models/user';
import config from '@/config';

const getAllUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const limit = parseInt(req.query.limit as string) | config.DEFAULT_RES_LIMIT;
        const offset = parseInt(req.query.offset as string) | config.DEFAULT_RES_OFFSET;
        const total = await User.countDocuments();

        const users = await User.find()
        .select('-__v')
        .limit(limit)
        .skip(offset)
        .lean()
        .exec();

        logger.info('User Data has been retrieved.', users);

        res.status(200).json({
            limit,
            offset,
            total,
            users,
        });
    } catch (err) {
        res.status(500).json({
            code: 'ServerError',
            message: 'Internal server error',
            error: err
        });
    };
}

export default getAllUser;