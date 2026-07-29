import { Router } from 'express';
import { body } from 'express-validator';
import * as projectsController from '../controllers/projects.controller';
import { authenticateToken, requireAdmin, requireProjectMember } from '../middleware/auth';

const router = Router();

// Apply auth middleware to all project routes
router.use(authenticateToken);

// GET /api/projects - list accessible projects for current user
router.get('/', projectsController.getProjects);

// POST /api/projects - create project (Admin only)
router.post(
  '/',
  requireAdmin,
  [
    body('name').trim().notEmpty().withMessage('Project name is required'),
    body('description').optional().trim(),
  ],
  projectsController.createProject
);

// GET /api/projects/:id - project detail + members
router.get('/:id', requireProjectMember, projectsController.getProjectById);

// PUT /api/projects/:id - update project (Admin only)
router.put(
  '/:id',
  requireAdmin,
  [
    body('name').trim().notEmpty().withMessage('Project name is required'),
    body('description').optional().trim(),
  ],
  projectsController.updateProject
);

// DELETE /api/projects/:id - delete project (Admin only)
router.delete('/:id', requireAdmin, projectsController.deleteProject);

// POST /api/projects/:id/members - add member (Admin only)
router.post(
  '/:id/members',
  requireAdmin,
  [body('userId').trim().notEmpty().withMessage('User ID is required')],
  projectsController.addProjectMember
);

// DELETE /api/projects/:id/members/:userId - remove member (Admin only)
router.delete('/:id/members/:userId', requireAdmin, projectsController.removeProjectMember);

export default router;
