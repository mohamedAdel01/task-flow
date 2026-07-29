import { Router } from 'express';
import * as usersController from '../controllers/users.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// GET /api/users - list users
router.get('/', authenticateToken, usersController.listUsers);

export default router;
