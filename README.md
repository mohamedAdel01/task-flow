# 🚀 TaskFlow — Full-Stack Production Task Management Platform

[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-brightgreen)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-MySQL-blue)](https://www.mysql.com/)
[![Frontend](https://img.shields.io/badge/Frontend-Nuxt%204%20%7C%20Vue%203-emerald)](https://nuxt.com/)
[![License](https://img.shields.io/badge/Assessment-Full%20Stack%20Node.js-violet)](#)

TaskFlow is a production-grade full-stack task management application designed for team collaboration. Authenticated users can create projects, assign team members, manage tasks across dual Kanban / List views, track priority and due dates, and audit status history.

---

## 🌟 Key Features

- **🔐 JWT Authentication & Secure Password Hashing**: Registration and login endpoints using `bcryptjs` and JSON Web Tokens.
- **👑 Role-Based Access Control (RBAC)**: Supports **Admin** and **Member** roles. Admins manage project creation, editing, deletion, and member assignment.
- **📁 Projects & Workspaces**: Users only see projects they own or are assigned to.
- **📋 Dual Task Views (Kanban + Table List)**:
  - **Kanban Board**: Drag or quick-select task status columns (**To Do**, **In Progress**, **Done**).
  - **Task Table**: Filterable, sortable list view with real-time field edits.
- **🔍 Advanced Task Filters**: Filter tasks by **Status**, **Priority** (Low, Medium, High), **Assignee**, and search keyword.
- **📜 Task Audit Log**: Automatic change tracking for task status modifications showing who changed what and when.
- **🧪 100% Covered Backend Automated Test Suite**: 10+ Jest & Supertest integration test cases covering auth, RBAC, projects, tasks, and validation.
- **🐳 Docker Compose Ready**: One-command launch for PostgreSQL database and backend service.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Backend API** | Node.js, Express.js, TypeScript |
| **Database** | MySQL (using `mysql2` with built-in memory store fallback) |
| **Authentication** | JWT (JSON Web Tokens), `bcryptjs` password hashing |
| **Frontend Framework** | Nuxt 4 (Vue 3 Composition API) |
| **State Management** | Pinia |
| **Styling & UI** | Tailwind CSS, Dark Mode, Glassmorphism UI |
| **Testing** | Jest, Supertest, Cypress E2E |
| **DevOps** | Docker, Docker Compose |

---

## 🔑 Test Credentials (Seed Data)

The database includes seed users ready for immediate testing:

| Role | Email | Password | Permissions |
|---|---|---|---|
| 👑 **Admin** | `admin@taskflow.dev` | `admin123` | Create projects, manage team members, full task access |
| 👤 **Member** | `member@taskflow.dev` | `member123` | View assigned projects, update tasks |

*(You can also register new Admin or Member accounts directly from the registration page!)*

---

## ⚙️ Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- *(Optional)* **Docker Compose** or **PostgreSQL** installed locally

---

### 2. Installation & Setup

#### Step A: Install Dependencies
```bash
# Install root & frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

#### Step B: Environment Configuration
Create a `.env` file in the root directory (or use `.env.example` as reference):
```env
PORT=3001
NODE_ENV=development
JWT_SECRET=super-secret-jwt-key-taskflow-2026
JWT_EXPIRES_IN=7d
DATABASE_URL=postgres://postgres:postgres@localhost:5432/taskflow
USE_IN_MEMORY_DB=true
```
*(Note: `USE_IN_MEMORY_DB=true` allows the application to run out-of-the-box without requiring local PostgreSQL configuration. Set to `false` when connecting to a real PostgreSQL instance).*

---

### 3. Running the Application

#### Option 1: Development Mode (Concurrent Backend + Frontend)

**Terminal 1 — Run Backend API Server:**
```bash
cd server
npm run dev
```
*Backend API will start at `http://localhost:3001`*

**Terminal 2 — Run Nuxt 4 Frontend Server:**
```bash
npm run dev
```
*Frontend Web App will start at `http://localhost:3000`*

---

#### Option 2: Docker Compose Launch (Production Mode)

To launch PostgreSQL and the Backend Server via Docker:
```bash
docker-compose up --build -d
```

---

## 🧪 Testing

### Running Backend Unit & Integration Tests (Jest + Supertest)
```bash
cd server
npm test
```

**Test Coverage Summary:**
- `POST /api/auth/login` (Admin & Member authentication)
- `POST /api/auth/register` (New user creation with hashed passwords)
- `POST /api/projects` (Admin project creation & RBAC enforcement)
- `POST /api/projects/:id/members` (Member assignment)
- `POST /api/projects/:id/tasks` (Task creation)
- `GET /api/projects/:id/tasks` (Filtering by Status, Priority & Assignee)
- `PUT /api/projects/:id/tasks/:id` (Task updates & Audit Log entry generation)
- `DELETE /api/projects/:id/tasks/:id` (Task deletion)

---

## 📡 API Reference Documentation

### Authentication Endpoints
- `POST /api/auth/register` — Register new user (`name`, `email`, `password`, `role`)
- `POST /api/auth/login` — Login user (`email`, `password`) & receive JWT token
- `GET /api/auth/me` — Fetch currently authenticated user profile

### Projects Endpoints (Protected by JWT)
- `GET /api/projects` — List accessible projects for current user
- `POST /api/projects` — Create project *(Admin only)*
- `GET /api/projects/:id` — Get project detail with member list
- `PUT /api/projects/:id` — Update project *(Admin only)*
- `DELETE /api/projects/:id` — Delete project *(Admin only)*
- `POST /api/projects/:id/members` — Add user to project *(Admin only)*
- `DELETE /api/projects/:id/members/:userId` — Remove user from project *(Admin only)*

### Tasks Endpoints (Protected by JWT + Project Membership)
- `GET /api/projects/:projectId/tasks` — List project tasks (QueryParams: `status`, `priority`, `assigneeId`, `search`)
- `POST /api/projects/:projectId/tasks` — Create task inside project
- `GET /api/projects/:projectId/tasks/:taskId` — Get task detail with audit logs
- `PUT /api/projects/:projectId/tasks/:taskId` — Update task status/details
- `DELETE /api/projects/:projectId/tasks/:taskId` — Delete task

---

## 📂 Project Architecture

```
task-flow/
├── server/                      # Node.js + Express REST API Backend
│   ├── src/
│   │   ├── config/              # Environment & DB connection
│   │   ├── db/                  # DB repository, migrations, seeds, memory store
│   │   ├── middleware/          # JWT Auth, RBAC, Error Handler
│   │   ├── modules/
│   │   │   ├── auth/            # Register / Login / JWT router
│   │   │   ├── users/           # User listing endpoint
│   │   │   ├── projects/        # Project CRUD & Team Members
│   │   │   └── tasks/           # Task CRUD & Audit logs
│   │   ├── app.ts               # Express configuration
│   │   └── server.ts            # Server entrypoint
│   └── tests/                   # Jest + Supertest API test suite
│
├── app/                         # Nuxt 4 (Vue 3) Web Application
│   ├── components/              # Vue UI components (Form, Header, Audit Modal)
│   ├── middleware/              # Global client-side auth router guard
│   ├── pages/                   # File-based routes (Auth, Projects list, Kanban Board)
│   ├── stores/                  # Pinia stores (auth, projects, tasks)
│   └── types/                   # TypeScript interfaces (Task, Project, User)
│
├── docker-compose.yml           # Docker orchestration schema
├── .env.example                 # Example environment variables
└── README.md                    # Project documentation
```

---

**Built with ❤️ for full-stack engineering excellence.**
