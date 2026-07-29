import { Router } from 'express';
import { body } from 'express-validator';
import * as tasksController from '../controllers/tasks.controller';
import { authenticateToken, requireProjectMember } from '../middleware/auth';

const router = Router({ mergeParams: true });

router.use(authenticateToken);

// GET /api/projects/:projectId/tasks - list tasks in project
router.get('/', requireProjectMember, tasksController.getTasks);

// POST /api/projects/:projectId/tasks - create task in project
router.post(
  '/',
  requireProjectMember,
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('description').optional().trim(),
    body('status').optional().isIn(['To Do', 'In Progress', 'Done']).withMessage('Invalid status'),
    body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
    body('dueDate').notEmpty().withMessage('Due date is required'),
    body('assigneeId').optional({ nullable: true }),
  ],
  tasksController.createTask
);

// GET /api/projects/:projectId/tasks/:taskId - get task detail + audit logs
router.get('/:taskId', requireProjectMember, tasksController.getTaskById);

// PUT /api/projects/:projectId/tasks/:taskId - update task
router.put(
  '/:taskId',
  requireProjectMember,
  [
    body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty'),
    body('description').optional().trim(),
    body('status').optional().isIn(['To Do', 'In Progress', 'Done']).withMessage('Invalid status'),
    body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
    body('dueDate').optional().notEmpty().withMessage('Due date cannot be empty'),
    body('assigneeId').optional({ nullable: true }),
  ],
  tasksController.updateTask
);

// DELETE /api/projects/:projectId/tasks/:taskId - delete task
router.delete('/:taskId', requireProjectMember, tasksController.deleteTask);

export default router;
