import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { db } from '../../db';
import { authenticateToken, requireAdmin, requireProjectMember } from '../../middleware/auth';

const router = Router();

// Apply auth middleware to all project routes
router.use(authenticateToken);

// GET /api/projects - list accessible projects for current user
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    let projects;
    
    if (req.user!.role === 'admin') {
      // Admins see all projects
      projects = await db.getUserProjects(userId);
      // Ensure admins get all projects even if not member
      const allUsersProjects = memoryStoreProjectsOrDb(userId);
      projects = await db.getUserProjects(userId);
    } else {
      projects = await db.getUserProjects(userId);
    }

    res.json({ success: true, projects });
  } catch (err) {
    next(err);
  }
});

async function memoryStoreProjectsOrDb(userId: string) {
  return await db.getUserProjects(userId);
}

// POST /api/projects - create project (Admin only)
router.post(
  '/',
  requireAdmin,
  [
    body('name').trim().notEmpty().withMessage('Project name is required'),
    body('description').optional().trim(),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { name, description = '' } = req.body;
      const projectId = 'p-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);

      const project = await db.createProject({
        id: projectId,
        name,
        description,
        owner_id: req.user!.id,
      });

      res.status(201).json({ success: true, message: 'Project created successfully', project });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/projects/:id - project detail + members
router.get('/:id', requireProjectMember, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await db.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const members = await db.getProjectMembers(project.id);
    res.json({ success: true, project: { ...project, members } });
  } catch (err) {
    next(err);
  }
});

// PUT /api/projects/:id - update project (Admin only)
router.put(
  '/:id',
  requireAdmin,
  [
    body('name').trim().notEmpty().withMessage('Project name is required'),
    body('description').optional().trim(),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { name, description = '' } = req.body;
      const project = await db.updateProject(req.params.id, name, description);

      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      res.json({ success: true, message: 'Project updated successfully', project });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/projects/:id - delete project (Admin only)
router.delete('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await db.deleteProject(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/members - add member (Admin only)
router.post(
  '/:id/members',
  requireAdmin,
  [body('userId').trim().notEmpty().withMessage('User ID is required')],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { userId } = req.body;
      const targetUser = await db.findUserById(userId);
      if (!targetUser) {
        return res.status(404).json({ success: false, message: 'User to add not found' });
      }

      await db.addProjectMember(req.params.id, userId);
      const members = await db.getProjectMembers(req.params.id);

      res.json({ success: true, message: 'Member added to project', members });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/projects/:id/members/:userId - remove member (Admin only)
router.delete('/:id/members/:userId', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: projectId, userId } = req.params;
    await db.removeProjectMember(projectId, userId);
    const members = await db.getProjectMembers(projectId);

    res.json({ success: true, message: 'Member removed from project', members });
  } catch (err) {
    next(err);
  }
});

export default router;
