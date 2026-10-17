import { Router } from 'express';
import { body, param } from 'express-validator';
import authenticate from '@/middlewares/authenticate';
import authorize from '@/middlewares/authorize';
import getCurrentUser from '@/controllers/v1/user/get_current_user';
import updateCurrentUser from '@/controllers/v1/user/update_current_user';
import deleteCurrentUser from '@/controllers/v1/user/delete_current_user';
import getAllUser from '@/controllers/v1/user/get_all_user';
import getUserById from '@/controllers/v1/user/get_user_by_id';
import deleteUserById from '@/controllers/v1/user/delete_user_by_id';
import validationError from '@/middlewares/validationError';

const router = Router();

router.get('/current', 
    authenticate, 
    authorize(['admin', 'user']), 
    getCurrentUser,
)

router.put('/current',
    authenticate,
    authorize(['admin', 'user']),
    body()
        .isObject()
        .withMessage('Request body must be an object')
        .bail()
        .custom((value) => [
            'username', 'email', 'password', 'first_name', 'last_name',
            'website', 'facebook', 'instagram', 'linkedin', 'x', 'youtube',
        ].some((field) => Object.hasOwn(value, field)))
        .withMessage('Provide at least one supported field to update'),
    body('username')
        .optional()
        .isString()
        .withMessage('Username must be a string')
        .bail()
        .trim()
        .isLength({ min: 1, max: 20 })
        .withMessage('Username must be between 1 and 20 characters'),
    body('email')
        .optional()
        .isString()
        .withMessage('Email must be a string')
        .bail()
        .trim()
        .isLength({ max: 50 })
        .withMessage('Email must be at most 50 characters')
        .isEmail()
        .withMessage('Invalid email address'),
    body('password')
        .optional()
        .hide()
        .isString()
        .withMessage('Password must be a string')
        .bail()
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
        .isByteLength({ max: 72 })
        .withMessage('Password must be at most 72 bytes'),
    body(['first_name', 'last_name'])
        .optional()
        .isString()
        .withMessage('Name must be a string')
        .bail()
        .trim()
        .isLength({ max: 20 })
        .withMessage('Name must be at most 20 characters'),
    body(['website', 'facebook', 'instagram', 'linkedin', 'x', 'youtube'])
        .optional()
        .isString()
        .withMessage('Social link must be a string')
        .bail()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Social link must be at most 100 characters')
        .bail()
        .if((value) => value !== '')
        .isURL({ protocols: ['http', 'https'], require_protocol: true, disallow_auth: true })
        .withMessage('Social link must be a valid HTTP or HTTPS URL'),
    validationError,
    updateCurrentUser,
)

router.delete('/current',
    authenticate,
    authorize(['admin', 'user']),
    deleteCurrentUser,
)

router.get('/',
    authenticate,
    authorize(['admin']),
    getAllUser,
)

router.get('/:userId',
    authenticate,
    authorize(['admin']),
    param('userId').isMongoId().withMessage('Invalid user ID'),
    validationError,
    getUserById,
)

router.delete('/:userId',
    authenticate,
    authorize(['admin']),
    param('userId').isMongoId().withMessage('Invalid user ID'),
    validationError,
    deleteUserById,
)

export default router;
