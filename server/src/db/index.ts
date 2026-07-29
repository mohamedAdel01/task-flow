import mysql, { Pool } from 'mysql2/promise';
import { config } from '../config/env';
import { memoryStore, UserRow, ProjectRow, ProjectMemberRow, TaskRow, AuditLogRow } from './memoryStore';

export let pool: Pool | null = null;

if (!config.useInMemoryDb) {
  try {
    pool = mysql.createPool(config.databaseUrl);
  } catch (err) {
    console.warn('MySQL Pool initialization failed, falling back to in-memory store:', err);
    pool = null;
  }
}

async function safeQuery<T>(queryFn: (p: Pool) => Promise<T>, fallbackFn: () => Promise<T> | T): Promise<T> {
  if (pool) {
    try {
      return await queryFn(pool);
    } catch (err: any) {
      if (
        err?.code === 'ECONNREFUSED' ||
        err?.code === 'ENOTFOUND' ||
        err?.code === 'ER_ACCESS_DENIED_ERROR' ||
        err?.message?.includes('ECONNREFUSED') ||
        err?.name === 'AggregateError'
      ) {
        console.warn('⚠️ MySQL server is not reachable on localhost:3306. Seamlessly falling back to built-in Memory Store.');
        pool = null;
        return await fallbackFn();
      }
      throw err;
    }
  }
  return await fallbackFn();
}

export const db = {
  // Users
  async findUserByEmail(email: string): Promise<UserRow | null> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [email]);
        return rows[0] || null;
      },
      () => {
        const user = memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        return user || null;
      }
    );
  },

  async findUserById(id: string): Promise<UserRow | null> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0] || null;
      },
      () => {
        const user = memoryStore.users.find(u => u.id === id);
        return user || null;
      }
    );
  },

  async createUser(user: Omit<UserRow, 'created_at'>): Promise<UserRow> {
    const created_at = new Date().toISOString();
    const newUser: UserRow = { ...user, created_at };
    return safeQuery(
      async (p) => {
        await p.query(
          'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [newUser.id, newUser.name, newUser.email, newUser.password_hash, newUser.role, newUser.created_at]
        );
        return newUser;
      },
      () => {
        memoryStore.users.push(newUser);
        return newUser;
      }
    );
  },

  async listUsers(): Promise<Omit<UserRow, 'password_hash'>[]> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>('SELECT id, name, email, role, created_at FROM users ORDER BY name ASC');
        return rows;
      },
      () => memoryStore.users.map(({ password_hash, ...rest }) => rest)
    );
  },

  // Projects
  async getUserProjects(userId: string): Promise<(ProjectRow & { role?: string; member_count?: number })[]> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>(
          `SELECT p.*, 
                  COUNT(pm.user_id) as member_count
           FROM projects p
           JOIN project_members pm ON p.id = pm.project_id
           WHERE pm.user_id = ?
           GROUP BY p.id
           ORDER BY p.updated_at DESC`,
          [userId]
        );
        return rows;
      },
      () => {
        const userProjectIds = memoryStore.projectMembers
          .filter(pm => pm.user_id === userId)
          .map(pm => pm.project_id);

        return memoryStore.projects
          .filter(p => userProjectIds.includes(p.id))
          .map(p => {
            const member_count = memoryStore.projectMembers.filter(pm => pm.project_id === p.id).length;
            return { ...p, member_count };
          })
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
      }
    );
  },

  async getProjectById(projectId: string): Promise<ProjectRow | null> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>('SELECT * FROM projects WHERE id = ?', [projectId]);
        return rows[0] || null;
      },
      () => memoryStore.projects.find(p => p.id === projectId) || null
    );
  },

  async createProject(project: Omit<ProjectRow, 'created_at' | 'updated_at'>): Promise<ProjectRow> {
    const now = new Date().toISOString();
    const newProject: ProjectRow = { ...project, created_at: now, updated_at: now };

    return safeQuery(
      async (p) => {
        await p.query(
          'INSERT INTO projects (id, name, description, owner_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
          [newProject.id, newProject.name, newProject.description, newProject.owner_id, newProject.created_at, newProject.updated_at]
        );
        await p.query('INSERT INTO project_members (project_id, user_id, joined_at) VALUES (?, ?, ?)', [
          newProject.id,
          newProject.owner_id,
          now,
        ]);
        return newProject;
      },
      () => {
        memoryStore.projects.push(newProject);
        memoryStore.projectMembers.push({
          project_id: newProject.id,
          user_id: newProject.owner_id,
          joined_at: now,
        });
        return newProject;
      }
    );
  },

  async updateProject(id: string, name: string, description: string): Promise<ProjectRow | null> {
    const now = new Date().toISOString();
    return safeQuery(
      async (p) => {
        await p.query(
          'UPDATE projects SET name = ?, description = ?, updated_at = ? WHERE id = ?',
          [name, description, now, id]
        );
        const [rows] = await p.query<any[]>('SELECT * FROM projects WHERE id = ?', [id]);
        return rows[0] || null;
      },
      () => {
        const proj = memoryStore.projects.find(p => p.id === id);
        if (!proj) return null;
        proj.name = name;
        proj.description = description;
        proj.updated_at = now;
        return proj;
      }
    );
  },

  async deleteProject(id: string): Promise<boolean> {
    return safeQuery(
      async (p) => {
        await p.query('DELETE FROM tasks WHERE project_id = ?', [id]);
        await p.query('DELETE FROM project_members WHERE project_id = ?', [id]);
        const [result]: any = await p.query('DELETE FROM projects WHERE id = ?', [id]);
        return (result.affectedRows || 0) > 0;
      },
      () => {
        memoryStore.tasks = memoryStore.tasks.filter(t => t.project_id !== id);
        memoryStore.projectMembers = memoryStore.projectMembers.filter(pm => pm.project_id !== id);
        const initialLen = memoryStore.projects.length;
        memoryStore.projects = memoryStore.projects.filter(p => p.id !== id);
        return memoryStore.projects.length < initialLen;
      }
    );
  },

  // Project Members
  async getProjectMembers(projectId: string): Promise<Omit<UserRow, 'password_hash'>[]> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>(
          `SELECT u.id, u.name, u.email, u.role, u.created_at
           FROM users u
           JOIN project_members pm ON u.id = pm.user_id
           WHERE pm.project_id = ?`,
          [projectId]
        );
        return rows;
      },
      () => {
        const memberUserIds = memoryStore.projectMembers
          .filter(pm => pm.project_id === projectId)
          .map(pm => pm.user_id);
        return memoryStore.users
          .filter(u => memberUserIds.includes(u.id))
          .map(({ password_hash, ...rest }) => rest);
      }
    );
  },

  async isUserProjectMember(projectId: string, userId: string): Promise<boolean> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>(
          'SELECT 1 FROM project_members WHERE project_id = ? AND user_id = ?',
          [projectId, userId]
        );
        return rows.length > 0;
      },
      () => memoryStore.projectMembers.some(pm => pm.project_id === projectId && pm.user_id === userId)
    );
  },

  async addProjectMember(projectId: string, userId: string): Promise<boolean> {
    const isMember = await this.isUserProjectMember(projectId, userId);
    if (isMember) return true;

    const joined_at = new Date().toISOString();
    return safeQuery(
      async (p) => {
        await p.query('INSERT INTO project_members (project_id, user_id, joined_at) VALUES (?, ?, ?)', [
          projectId,
          userId,
          joined_at,
        ]);
        return true;
      },
      () => {
        memoryStore.projectMembers.push({ project_id: projectId, user_id: userId, joined_at });
        return true;
      }
    );
  },

  async removeProjectMember(projectId: string, userId: string): Promise<boolean> {
    return safeQuery(
      async (p) => {
        await p.query('DELETE FROM project_members WHERE project_id = ? AND user_id = ?', [projectId, userId]);
        return true;
      },
      () => {
        memoryStore.projectMembers = memoryStore.projectMembers.filter(
          pm => !(pm.project_id === projectId && pm.user_id === userId)
        );
        return true;
      }
    );
  },

  // Tasks
  async getTasksByProject(
    projectId: string,
    filters?: { status?: string; priority?: string; assigneeId?: string; search?: string }
  ): Promise<any[]> {
    return safeQuery(
      async (p) => {
        let query = `
          SELECT t.*, 
                 c.name as creator_name, c.email as creator_email,
                 a.name as assignee_name, a.email as assignee_email
          FROM tasks t
          LEFT JOIN users c ON t.creator_id = c.id
          LEFT JOIN users a ON t.assignee_id = a.id
          WHERE t.project_id = ?
        `;
        const params: any[] = [projectId];

        if (filters?.status && filters.status !== 'All') {
          query += ` AND t.status = ?`;
          params.push(filters.status);
        }
        if (filters?.priority && filters.priority !== 'All') {
          query += ` AND t.priority = ?`;
          params.push(filters.priority);
        }
        if (filters?.assigneeId && filters.assigneeId !== 'All') {
          query += ` AND t.assignee_id = ?`;
          params.push(filters.assigneeId);
        }
        if (filters?.search?.trim()) {
          query += ` AND (LOWER(t.title) LIKE ? OR LOWER(t.description) LIKE ?)`;
          params.push(`%${filters.search.trim().toLowerCase()}%`, `%${filters.search.trim().toLowerCase()}%`);
        }

        query += ` ORDER BY t.created_at DESC`;

        const [rows] = await p.query<any[]>(query, params);
        return rows;
      },
      () => {
        let tasks = memoryStore.tasks.filter(t => t.project_id === projectId);

        if (filters?.status && filters.status !== 'All') {
          tasks = tasks.filter(t => t.status === filters.status);
        }
        if (filters?.priority && filters.priority !== 'All') {
          tasks = tasks.filter(t => t.priority === filters.priority);
        }
        if (filters?.assigneeId && filters.assigneeId !== 'All') {
          tasks = tasks.filter(t => t.assignee_id === filters.assigneeId);
        }
        if (filters?.search?.trim()) {
          const q = filters.search.trim().toLowerCase();
          tasks = tasks.filter(t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
        }

        return tasks.map(t => {
          const creator = memoryStore.users.find(u => u.id === t.creator_id);
          const assignee = memoryStore.users.find(u => u.id === t.assignee_id);
          return {
            ...t,
            creator_name: creator ? creator.name : 'Unknown',
            creator_email: creator ? creator.email : '',
            assignee_name: assignee ? assignee.name : null,
            assignee_email: assignee ? assignee.email : null,
          };
        }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
    );
  },

  async getTaskById(taskId: string): Promise<TaskRow | null> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>('SELECT * FROM tasks WHERE id = ?', [taskId]);
        return rows[0] || null;
      },
      () => memoryStore.tasks.find(t => t.id === taskId) || null
    );
  },

  async createTask(task: Omit<TaskRow, 'created_at' | 'updated_at'>): Promise<TaskRow> {
    const now = new Date().toISOString();
    const newTask: TaskRow = { ...task, created_at: now, updated_at: now };

    return safeQuery(
      async (p) => {
        await p.query(
          `INSERT INTO tasks (id, project_id, title, description, status, priority, due_date, creator_id, assignee_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            newTask.id,
            newTask.project_id,
            newTask.title,
            newTask.description,
            newTask.status,
            newTask.priority,
            newTask.due_date,
            newTask.creator_id,
            newTask.assignee_id,
            newTask.created_at,
            newTask.updated_at,
          ]
        );
        return newTask;
      },
      () => {
        memoryStore.tasks.push(newTask);
        return newTask;
      }
    );
  },

  async updateTask(id: string, patch: Partial<Omit<TaskRow, 'id' | 'project_id' | 'created_at'>>, userId: string): Promise<TaskRow | null> {
    const existingTask = await this.getTaskById(id);
    if (!existingTask) return null;

    const now = new Date().toISOString();
    const updatedTask: TaskRow = {
      ...existingTask,
      ...patch,
      updated_at: now,
    };

    if (patch.status && patch.status !== existingTask.status) {
      await this.createAuditLog({
        id: 'audit-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        task_id: id,
        user_id: userId,
        old_status: existingTask.status,
        new_status: patch.status,
        changed_at: now,
      });
    }

    return safeQuery(
      async (p) => {
        await p.query(
          `UPDATE tasks 
           SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, assignee_id = ?, updated_at = ?
           WHERE id = ?`,
          [
            updatedTask.title,
            updatedTask.description,
            updatedTask.status,
            updatedTask.priority,
            updatedTask.due_date,
            updatedTask.assignee_id,
            updatedTask.updated_at,
            id,
          ]
        );
        return updatedTask;
      },
      () => {
        const idx = memoryStore.tasks.findIndex(t => t.id === id);
        if (idx !== -1) {
          memoryStore.tasks[idx] = updatedTask;
        }
        return updatedTask;
      }
    );
  },

  async deleteTask(id: string): Promise<boolean> {
    return safeQuery(
      async (p) => {
        const [result]: any = await p.query('DELETE FROM tasks WHERE id = ?', [id]);
        return (result.affectedRows || 0) > 0;
      },
      () => {
        const initialLen = memoryStore.tasks.length;
        memoryStore.tasks = memoryStore.tasks.filter(t => t.id !== id);
        return memoryStore.tasks.length < initialLen;
      }
    );
  },

  // Audit Logs
  async createAuditLog(log: AuditLogRow): Promise<AuditLogRow> {
    return safeQuery(
      async (p) => {
        await p.query(
          `INSERT INTO task_audit_log (id, task_id, user_id, old_status, new_status, changed_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [log.id, log.task_id, log.user_id, log.old_status, log.new_status, log.changed_at]
        );
        return log;
      },
      () => {
        memoryStore.auditLogs.push(log);
        return log;
      }
    );
  },

  async getTaskAuditLogs(taskId: string): Promise<any[]> {
    return safeQuery(
      async (p) => {
        const [rows] = await p.query<any[]>(
          `SELECT l.*, u.name as user_name, u.email as user_email
           FROM task_audit_log l
           JOIN users u ON l.user_id = u.id
           WHERE l.task_id = ?
           ORDER BY l.changed_at DESC`,
          [taskId]
        );
        return rows;
      },
      () => {
        return memoryStore.auditLogs
          .filter(l => l.task_id === taskId)
          .map(l => {
            const u = memoryStore.users.find(usr => usr.id === l.user_id);
            return {
              ...l,
              user_name: u ? u.name : 'Unknown User',
              user_email: u ? u.email : '',
            };
          })
          .sort((a, b) => new Date(b.changed_at).getTime() - new Date(a.changed_at).getTime());
      }
    );
  },

  // Reset store for testing
  resetMemoryStore() {
    memoryStore.seed();
  }
};
