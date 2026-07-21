# TaskFlow - Task Management Mini App

![TaskFlow](/task-management-mini-app/public/favicon.ico) <!-- Placeholder, replace with actual banner if available -->

A modern, beautiful, and fully functional Task Management application built with **Nuxt 4**, **Vue 3 (Composition API)**, **Pinia**, and **Tailwind CSS**. 

TaskFlow allows you to easily manage your daily tasks with a premium user interface, featuring full localization (English and Arabic), browser persistence, and robust automated testing.

---

## ✨ Features

- **Full CRUD Functionality**: Easily add, edit, delete, and view task details.
- **Premium UI/UX**: Designed with modern aesthetics using Tailwind CSS. Features glassmorphism, micro-animations, custom modals, and responsive design for mobile and desktop.
- **Internationalization (i18n)**: Fully localized in **English (LTR)** and **Arabic (RTL)**. The layout automatically adapts to the reading direction.
- **State Management**: Centralized, robust state management using **Pinia**, handling data fetching, task filtering (All, Pending, In Progress, Done), and search.
- **Data Persistence**: Tasks are securely saved in the browser's `localStorage`. Your tasks remain safe even if you refresh or close the page.
- **Optimized SVG Icons**: Icons are managed efficiently using `nuxt-svgo`, allowing seamless styling and scaling directly through Tailwind utility classes.
- **End-to-End Testing**: Includes automated E2E tests built with **Cypress** to ensure core workflows (like adding a task) function flawlessly.

---

## 🛠️ Tech Stack

- **Framework**: [Nuxt 4](https://nuxt.com/) / [Vue 3](https://vuejs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **State Management**: [Pinia](https://pinia.vuejs.org/)
- **Localization**: [@nuxtjs/i18n](https://i18n.nuxtjs.org/)
- **Icons**: [nuxt-svgo](https://nuxt.com/modules/nuxt-svgo)
- **Testing**: [Cypress](https://www.cypress.io/)

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have Node.js (v18+) and npm/pnpm/yarn installed.

### 2. Install Dependencies
Clone the repository and install the required dependencies:

```bash
npm install
```

### 3. Run the Development Server
Start the local development server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## 🧪 Testing with Cypress

This project uses Cypress for End-to-End (E2E) testing to ensure the UI behaves as expected. The tests simulate real user interactions, such as creating new tasks.

To run the Cypress tests, use one of the following commands:

**Run tests in the background (Headless mode):**
```bash
npm run test:e2e
```

**Open the Cypress interactive UI (Browser mode):**
```bash
npm run test:e2e:open
```

*(Note: Ensure your Nuxt development server is running before executing the tests. The Cypress configuration is set to point to Nuxt's IPv6 localhost `http://[::1]:3000` to prevent port conflicts with other local backend services).*

---

## 📂 Project Structure

- `app/components/` - Reusable Vue components (AppHeader, TaskCard, TaskForm, TaskList, TaskFilters).
- `app/pages/` - Application routes (`index.vue` for the main list, `tasks/[id].vue` for task details).
- `app/stores/` - Pinia stores (`tasks.ts` handles the application state and `localStorage`).
- `assets/icons/` - Raw SVG files automatically processed by `nuxt-svgo`.
- `cypress/e2e/` - Cypress test specs (`add_task.cy.ts`).
- `i18n/lang/` - Localization JSON dictionaries (`ar.json` and `en.json`).

---

**Built with ❤️ for productivity.**
