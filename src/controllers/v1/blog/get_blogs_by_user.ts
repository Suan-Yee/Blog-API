import { logger } from '@/lib/winston';
import config from '@/config';
import type { Request, Response } from 'express';
import type { QueryFilter } from 'mongoose';

import Blog, { type IBlog } from '@/models/blog';
import User from '@/models/user';

const getBlogByUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.params.userId as string;
        const currentUserId = req.userId;
        const limit = parseInt(req.query.limit as string) || config.DEFAULT_RES_LIMIT;
        const offset = parseInt(req.query.offset as string) || config.DEFAULT_RES_OFFSET;

        const currentUser = await User.findById(currentUserId).select('role').lean().exec();
        const query: QueryFilter<IBlog> = { author: userId };

        if (currentUser?.role === 'user') {
            query.status = 'published';
        }
        const total = await Blog.countDocuments(query);
        const blogs = await Blog.find(query)
            .select('-banner.publicId -__v')
            .populate('author', '-createdAt -updatedAt -__v')
            .limit(limit)
            .skip(offset)
            .sort({ createdAt: -1 })
            .lean()
            .exec();

        res.status(200).json({
            limit,
            offset,
            total,
            blogs,
        });
    } catch (err) {
        res.status(500).json({
            code: 'ServerError',
            message: 'Internal server error',
            error: err,
        });
        logger.error('Error while fetching blogs by user', err);
    }
}

export default getBlogByUser;
