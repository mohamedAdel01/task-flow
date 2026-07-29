import bcrypt from 'bcryptjs';

export interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'member';
  created_at: string;
}

export interface ProjectRow {
  id: string;
  name: string;
  description: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMemberRow {
  project_id: string;
  user_id: string;
  joined_at: string;
}

export interface TaskRow {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: 'To Do' | 'In Progress' | 'Done';
  priority: 'Low' | 'Medium' | 'High';
  due_date: string;
  creator_id: string;
  assignee_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: string;
  task_id: string;
  user_id: string;
  old_status: string;
  new_status: string;
  changed_at: string;
}

class MemoryStore {
  users: UserRow[] = [];
  projects: ProjectRow[] = [];
  projectMembers: ProjectMemberRow[] = [];
  tasks: TaskRow[] = [];
  auditLogs: AuditLogRow[] = [];

  constructor() {
    this.seed();
  }

  seed() {
    this.users = [];
    this.projects = [];
    this.projectMembers = [];
    this.tasks = [];
    this.auditLogs = [];

    const adminPassword = bcrypt.hashSync('admin123', 10);
    const memberPassword = bcrypt.hashSync('member123', 10);

    const adminUser: UserRow = {
      id: 'u-admin-1',
      name: 'Admin User',
      email: 'admin@taskflow.dev',
      password_hash: adminPassword,
      role: 'admin',
      created_at: new Date('2026-07-01T08:00:00Z').toISOString(),
    };

    const memberUser: UserRow = {
      id: 'u-member-1',
      name: 'Member User',
      email: 'member@taskflow.dev',
      password_hash: memberPassword,
      role: 'member',
      created_at: new Date('2026-07-01T08:00:00Z').toISOString(),
    };

    this.users.push(adminUser, memberUser);

    const mainProject: ProjectRow = {
      id: 'p-1',
      name: 'Core System Overhaul',
      description: 'Main project to modernize the task management platform.',
      owner_id: adminUser.id,
      created_at: new Date('2026-07-01T09:00:00Z').toISOString(),
      updated_at: new Date('2026-07-01T09:00:00Z').toISOString(),
    };

    this.projects.push(mainProject);
    this.projectMembers.push(
      { project_id: mainProject.id, user_id: adminUser.id, joined_at: new Date().toISOString() },
      { project_id: mainProject.id, user_id: memberUser.id, joined_at: new Date().toISOString() }
    );

    const seedTasks: TaskRow[] = [
      {
        id: 't-1',
        project_id: mainProject.id,
        title: 'Setup PostgreSQL Schema',
        description: 'Design and execute migrations for users, projects, and tasks.',
        status: 'Done',
        priority: 'High',
        due_date: '2026-08-10',
        creator_id: adminUser.id,
        assignee_id: memberUser.id,
        created_at: '2026-07-02T10:00:00Z',
        updated_at: '2026-07-02T10:00:00Z',
      },
      {
        id: 't-2',
        project_id: mainProject.id,
        title: 'Implement JWT Authentication',
        description: 'Build secure login and registration endpoints with bcrypt password hashing.',
        status: 'In Progress',
        priority: 'High',
        due_date: '2026-08-15',
        creator_id: adminUser.id,
        assignee_id: adminUser.id,
        created_at: '2026-07-03T11:00:00Z',
        updated_at: '2026-07-03T11:00:00Z',
      },
      {
        id: 't-3',
        project_id: mainProject.id,
        title: 'Add Role-Based Access Control',
        description: 'Ensure only Admins can create/edit projects and manage team members.',
        status: 'To Do',
        priority: 'Medium',
        due_date: '2026-08-20',
        creator_id: adminUser.id,
        assignee_id: memberUser.id,
        created_at: '2026-07-04T12:00:00Z',
        updated_at: '2026-07-04T12:00:00Z',
      },
    ];

    this.tasks.push(...seedTasks);
  }
}

export const memoryStore = new MemoryStore();
