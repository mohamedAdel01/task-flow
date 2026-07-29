import { Request, Response, NextFunction } from 'express';
import { db } from '../db';

export const listUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await db.listUsers();
    res.json({
      success: true,
      users,
    });
  } catch (err) {
    next(err);
  }
};
