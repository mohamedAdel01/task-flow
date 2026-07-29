import bcrypt from 'bcryptjs';
import { db } from './index';

async function seed() {
  console.log('Seeding database with default users and sample project...');

  const existingAdmin = await db.findUserByEmail('admin@taskflow.dev');
  if (!existingAdmin) {
    const adminPassword = await bcrypt.hash('admin123', 10);
    await db.createUser({
      id: 'u-admin-1',
      name: 'Admin User',
      email: 'admin@taskflow.dev',
      password_hash: adminPassword,
      role: 'admin',
    });
  }

  const existingMember = await db.findUserByEmail('member@taskflow.dev');
  if (!existingMember) {
    const memberPassword = await bcrypt.hash('member123', 10);
    await db.createUser({
      id: 'u-member-1',
      name: 'Member User',
      email: 'member@taskflow.dev',
      password_hash: memberPassword,
      role: 'member',
    });
  }

  const existingProject = await db.getProjectById('p-1');
  if (!existingProject) {
    await db.createProject({
      id: 'p-1',
      name: 'Core System Overhaul',
      description: 'Main project to modernize the task management platform.',
      owner_id: 'u-admin-1',
    });

    await db.addProjectMember('p-1', 'u-member-1');

    await db.createTask({
      id: 't-1',
      project_id: 'p-1',
      title: 'Setup Database Schema',
      description: 'Design and execute migrations for users, projects, and tasks.',
      status: 'Done',
      priority: 'High',
      due_date: '2026-08-10',
      creator_id: 'u-admin-1',
      assignee_id: 'u-member-1',
    });

    await db.createTask({
      id: 't-2',
      project_id: 'p-1',
      title: 'Implement JWT Authentication',
      description: 'Build secure login and registration endpoints with bcrypt password hashing.',
      status: 'In Progress',
      priority: 'High',
      due_date: '2026-08-15',
      creator_id: 'u-admin-1',
      assignee_id: 'u-admin-1',
    });

    await db.createTask({
      id: 't-3',
      project_id: 'p-1',
      title: 'Add Role-Based Access Control',
      description: 'Ensure only Admins can create/edit projects and manage team members.',
      status: 'To Do',
      priority: 'Medium',
      due_date: '2026-08-20',
      creator_id: 'u-admin-1',
      assignee_id: 'u-member-1',
    });
  }

  console.log('Database seeded successfully!');
  console.log('----------------------------------------------------');
  console.log('Admin Account:   admin@taskflow.dev / admin123');
  console.log('Member Account:  member@taskflow.dev / member123');
  console.log('----------------------------------------------------');
}

if (require.main === module) {
  seed();
}

export { seed };
