import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { db } from '../db';

export const getProjects = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const projects = await db.getUserProjects(userId);
    res.json({ success: true, projects });
  } catch (err) {
    next(err);
  }
};

export const createProject = async (req: Request, res: Response, next: NextFunction) => {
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
};

export const getProjectById = async (req: Request, res: Response, next: NextFunction) => {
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
};

export const updateProject = async (req: Request, res: Response, next: NextFunction) => {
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
};

export const deleteProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await db.deleteProject(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const addProjectMember = async (req: Request, res: Response, next: NextFunction) => {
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
};

export const removeProjectMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: projectId, userId } = req.params;
    await db.removeProjectMember(projectId, userId);
    const members = await db.getProjectMembers(projectId);

    res.json({ success: true, message: 'Member removed from project', members });
  } catch (err) {
    next(err);
  }
};
