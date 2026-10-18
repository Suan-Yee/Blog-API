import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';

import authenticate from '@/middlewares/authenticate';
import validationError from '@/middlewares/validationError';
import authorize from '@/middlewares/authorize';
import uploadBlogBanner from '@/middlewares/upload_blog_banner';
import createBlog from '@/controllers/v1/blog/create_blog';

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

export default router;
