import { logger } from '@/lib/winston';
import type { Request, Response } from 'express';
import User from '@/models/user';

const deleteCurrentUser = async (req: Request, res: Response): Promise<void> => {

    const userId = req.userId;
    try {
        await User.deleteOne({ _id: userId });
        logger.info('A user account has been deleted.', userId);

        res.sendStatus(204);
    } catch (err) {
        res.status(500).json({
            code: 'ServerError',
            message: 'Internal server error',
            error: err
        })
    }
}

export default deleteCurrentUser;