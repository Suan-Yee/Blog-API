import { logger } from '@/lib/winston';
import User from '@/models/user';
import type { Request, Response } from 'express';

const deleteUserById = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await User.deleteOne({ _id: req.params.userId });

        if (result.deletedCount === 0) {
            res.status(404).json({
                code: 'NotFound',
                message: 'User not found',
            });
            return;
        }

        logger.info('A user account has been deleted.', { userId: req.params.userId });
        res.sendStatus(204);
    } catch (err) {
        res.status(500).json({
            code: 'ServerError',
            message: 'Internal server error',
        });
        logger.error('Error while deleting user by ID', err);
    }
};

export default deleteUserById;
