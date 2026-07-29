import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { db } from '../db';

export const getTasks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { status, priority, assigneeId, search } = req.query as Record<string, string>;

    const tasks = await db.getTasksByProject(projectId, { status, priority, assigneeId, search });
    res.json({ success: true, tasks });
  } catch (err) {
    next(err);
  }
};

export const createTask = async (req: Request, res: Response, next: NextFunction) => {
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
};

export const getTaskById = async (req: Request, res: Response, next: NextFunction) => {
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
};

export const updateTask = async (req: Request, res: Response, next: NextFunction) => {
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
};

export const deleteTask = async (req: Request, res: Response, next: NextFunction) => {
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
};
