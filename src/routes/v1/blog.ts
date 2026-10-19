import { Router } from 'express';
import { body, query, param } from 'express-validator';
import multer from 'multer';

import authenticate from '@/middlewares/authenticate';
import validationError from '@/middlewares/validationError';
import authorize from '@/middlewares/authorize';
import uploadBlogBanner from '@/middlewares/upload_blog_banner';
import createBlog from '@/controllers/v1/blog/create_blog';
import getAllBlogs from '@/controllers/v1/blog/get_all_blog';
import getBlogsByUser from '@/controllers/v1/blog/get_blogs_by_user';
import getBlogBySlug from '@/controllers/v1/blog/get_blog_by_slug';

const upload = multer();

const router = Router();

router.post('/',
    authenticate,
    authorize(['admin']),
    body('title')
        .isString()
        .withMessage('Title must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .bail()
        .isLength({ max: 50 })
        .withMessage('Title must be at most 50 characters'),
    body('content')
        .isString()
        .withMessage('Content must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Content is required'),
    body('status')
        .optional()
        .isString()
        .withMessage('Status must be a string')
        .bail()
        .isIn(['draft', 'published'])
        .withMessage('Status must be either draft or published'),
    validationError,
    upload.single('banner_image'),
    uploadBlogBanner('post'),
    createBlog,
);

router.get('/',
    authenticate,
    authorize(['admin', 'user']),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage('Limit must be between 1 and 50'),
    query('offset')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Offset must be a positive integer'),
    validationError,
    getAllBlogs,
);

router.get('/user/:userId',
    authenticate,
    authorize(['admin', 'user']),
    param('userId').isMongoId().withMessage('Invalid user ID'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage('Limit must be between 1 and 50'),
    query('offset')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Offset must be a positive integer'),
    validationError,
    getBlogsByUser,
);

router.get('/:slug',
    authenticate,
    authorize(['admin', 'user']),
    param('slug').notEmpty().withMessage('Slug is required'),
    validationError,
    getBlogBySlug,
);

export default router;
