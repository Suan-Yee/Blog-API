import Router from 'express';
import { register } from '@/controllers/v1/register'

const router = Router();
router.post('/register', register);

export default router;