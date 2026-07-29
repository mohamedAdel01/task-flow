import { Router, Request, Response, NextFunction } from 'express';
import { db } from '../../db';
import { authenticateToken } from '../../middleware/auth';

const router = Router();

// GET /api/users - list users
router.get('/', authenticateToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await db.listUsers();
    res.json({
      success: true,
      users,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
