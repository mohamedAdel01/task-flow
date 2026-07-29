import { Router, Request, Response, NextFunction } from 'express';
import { body, query, validationResult } from 'express-validator';
import { db } from '../../db';
import { authenticateToken, requireProjectMember } from '../../middleware/auth';

const router = Router({ mergeParams: true });

router.use(authenticateToken);

// GET /api/projects/:projectId/tasks - list tasks in project
router.get('/', requireProjectMember, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { status, priority, assigneeId, search } = req.query as Record<string, string>;

    const tasks = await db.getTasksByProject(projectId, { status, priority, assigneeId, search });
    res.json({ success: true, tasks });
  } catch (err) {
    next(err);
  }
});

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
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { projectId } = req.params;
      const { title, description = '', status = 'To Do', priority = 'Medium', dueDate, assigneeId = null } = req.body;

      const taskId = 't-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);

      const newTask = await db.createTask({
        id: taskId,
        project_id: projectId,
        title,
        description,
        status,
        priority,
        due_date: dueDate,
        creator_id: req.user!.id,
        assignee_id: assigneeId || null,
      });

      res.status(201).json({ success: true, message: 'Task created successfully', task: newTask });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/projects/:projectId/tasks/:taskId - get task detail + audit logs
router.get('/:taskId', requireProjectMember, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { taskId } = req.params;
    const task = await db.getTaskById(taskId);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const auditLogs = await db.getTaskAuditLogs(taskId);

    res.json({ success: true, task: { ...task, auditLogs } });
  } catch (err) {
    next(err);
  }
});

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
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { taskId } = req.params;
      const patch = req.body;

      if (patch.dueDate) {
        patch.due_date = patch.dueDate;
        delete patch.dueDate;
      }
      if (patch.assigneeId !== undefined) {
        patch.assignee_id = patch.assigneeId;
        delete patch.assigneeId;
      }

      const updatedTask = await db.updateTask(taskId, patch, req.user!.id);

      if (!updatedTask) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      res.json({ success: true, message: 'Task updated successfully', task: updatedTask });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/projects/:projectId/tasks/:taskId - delete task
router.delete('/:taskId', requireProjectMember, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { taskId } = req.params;
    const deleted = await db.deleteTask(taskId);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
