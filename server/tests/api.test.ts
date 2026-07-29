import request from 'supertest';
import app from '../src/app';
import { db } from '../src/db';

describe('TaskFlow Backend API Tests', () => {
  let adminToken: string;
  let memberToken: string;
  let createdProjectId: string;
  let createdTaskId: string;
  let newMemberId: string;

  beforeEach(() => {
    db.resetMemoryStore();
  });

  // Test 1: User Authentication & Role JWT Generation
  describe('Auth API (/api/auth)', () => {
    it('should login admin user and return JWT token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@taskflow.dev', password: 'admin123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.role).toBe('admin');
      adminToken = res.body.token;
    });

    it('should register a new member user and return token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Sarah Connor',
          email: 'sarah@taskflow.dev',
          password: 'password123',
          role: 'member',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.name).toBe('Sarah Connor');
      expect(res.body.user.role).toBe('member');
      memberToken = res.body.token;
      newMemberId = res.body.user.id;
    });

    it('should reject invalid credentials with 401', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@taskflow.dev', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  // Test 2: Project CRUD & Admin Role Authorization
  describe('Projects API (/api/projects)', () => {
    beforeEach(async () => {
      const adminRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@taskflow.dev', password: 'admin123' });
      adminToken = adminRes.body.token;

      const memberRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'member@taskflow.dev', password: 'member123' });
      memberToken = memberRes.body.token;
    });

    it('should allow Admin to create a project', async () => {
      const res = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Marketing Campaign',
          description: 'Q3 Product launch design and marketing tasks',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.project.name).toBe('New Marketing Campaign');
      createdProjectId = res.body.project.id;
    });

    it('should prevent Member from creating a project (403 Forbidden)', async () => {
      const res = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          name: 'Unauthorized Project',
          description: 'Should fail',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should allow Admin to add member to project', async () => {
      // First create project
      const projRes = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Team Project', description: 'Testing member addition' });

      const pId = projRes.body.project.id;

      const memberUserRes = await request(app)
        .post('/api/auth/register')
        .send({ name: 'John Member', email: 'john@taskflow.dev', password: 'password123', role: 'member' });

      const res = await request(app)
        .post(`/api/projects/${pId}/members`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ userId: memberUserRes.body.user.id });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  // Test 3: Task CRUD Operations
  describe('Tasks API (/api/projects/:projectId/tasks)', () => {
    beforeEach(async () => {
      const adminRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@taskflow.dev', password: 'admin123' });
      adminToken = adminRes.body.token;
    });

    it('should create a new task in project p-1', async () => {
      const res = await request(app)
        .post('/api/projects/p-1/tasks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Design API Endpoints',
          description: 'Create REST endpoints for authentication and task management',
          status: 'To Do',
          priority: 'High',
          dueDate: '2026-08-30',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.task.title).toBe('Design API Endpoints');
      createdTaskId = res.body.task.id;
    });

    it('should filter tasks by status and priority', async () => {
      const res = await request(app)
        .get('/api/projects/p-1/tasks?status=Done&priority=High')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.tasks)).toBe(true);
      res.body.tasks.forEach((t: any) => {
        expect(t.status).toBe('Done');
        expect(t.priority).toBe('High');
      });
    });

    it('should update task status and generate audit log entry', async () => {
      const updateRes = await request(app)
        .put('/api/projects/p-1/tasks/t-3')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'In Progress' });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.success).toBe(true);
      expect(updateRes.body.task.status).toBe('In Progress');

      const detailRes = await request(app)
        .get('/api/projects/p-1/tasks/t-3')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(detailRes.status).toBe(200);
      expect(detailRes.body.task.auditLogs).toBeDefined();
      expect(detailRes.body.task.auditLogs.length).toBeGreaterThan(0);
      expect(detailRes.body.task.auditLogs[0].new_status).toBe('In Progress');
    });

    it('should delete a task', async () => {
      const res = await request(app)
        .delete('/api/projects/p-1/tasks/t-1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
