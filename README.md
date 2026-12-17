# Internship Application Tracker

A full-stack web application that helps students track every internship they apply to — where they applied, the current status, upcoming deadlines, and a full history of status changes.

---

## Features

- **Authentication** — register, log in, log out; all data is private per user
- **Application management** — create, view, edit, and delete applications with fields for company, role, job link, location, applied date, deadline, status, and notes
- **Status tracking** — six statuses (Saved → Applied → Assessment → Interview → Offer / Rejected); every change is timestamped in a history log
- **Search, filter, sort** — search by company or role, filter by status, sort by deadline
- **Dashboard** — counts per status, upcoming deadlines (next 7 days), and overdue items

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6, Axios, CSS Modules |
| Backend | Node.js, Express 4, asyncHandler middleware |
| Database | MongoDB Atlas, Mongoose 9 |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Tests | Jest 29, Supertest 7 |

---

## Architecture

```
internship-tracker/
├── server/                  Express REST API
│   ├── config/db.js         Mongoose connection helper
│   ├── models/              User, Application (with statusHistory sub-array)
│   ├── middleware/          JWT auth guard, asyncHandler, central error handler
│   ├── controllers/         authController, applicationController
│   ├── routes/              authRoutes, applicationRoutes
│   └── tests/               auth.test.js, application.test.js
│
└── client/                  React + Vite SPA
    └── src/
        ├── context/         AuthContext (token + user state)
        ├── services/        api.js (Axios instance), authService, applicationService
        ├── components/      Navbar, ProtectedRoute, ApplicationCard, ApplicationForm,
        │                    StatusBadge, StatusHistory, DashboardCard
        └── pages/           Login, Register, Dashboard, Applications, ApplicationDetail, NotFound
```

The client and server run on separate ports during development. Vite proxies `/api/*` requests to the Express server, so no CORS issues appear in the browser address bar.

---

## Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- A MongoDB Atlas account with two databases: one for development, one for tests

---

## Setup

```bash
# 1. Clone the repository
git clone https://github.com/GH2023005131/internship-application-tracker.git
cd internship-application-tracker

# 2. Install server dependencies
cd server
npm install

# 3. Configure environment variables
cp .env.example .env
# Open server/.env and fill in:
#   MONGODB_URI       — your Atlas connection string (dev database)
#   JWT_SECRET        — a long, random secret string
#   JWT_EXPIRES_IN    — e.g. 7d
#   TEST_MONGODB_URI  — your Atlas connection string (test database, different DB name)
#   PORT              — optional, defaults to 5000

# 4. Install client dependencies
cd ../client
npm install
```

---

## Running the app

Open two terminal windows.

**Terminal 1 — server**
```bash
cd server
npm run dev
# Server starts on http://localhost:5000
# "MongoDB connected: <host>" confirms Atlas connection
```

**Terminal 2 — client**
```bash
cd client
npm run dev
# App opens at http://localhost:5173
```

Navigate to `http://localhost:5173`, register an account, and start adding applications.

---

## Running tests

The test suite targets the server only. Make sure `TEST_MONGODB_URI` is set in `server/.env` and points to a **separate** database from the development one.

```bash
cd server
npm test
```

Jest runs both suites (`auth.test.js` and `application.test.js`) in band. Each suite connects to the test database, runs its cases, and cleans up after itself.

```
Test Suites: 2 passed, 2 total
Tests:       27 passed, 27 total
```

---

## Known Limitations

- **JWT storage** — tokens are kept in `localStorage`. A production deployment should use `httpOnly` cookies to reduce XSS exposure.
- **No token revocation** — logging out removes the token from the client only; the token remains valid on the server until it expires (7 days).
- **No pagination** — the application list endpoint returns all results. Large datasets would need cursor- or offset-based pagination.
- **No rate limiting** — the login and register endpoints have no brute-force protection. A library such as `express-rate-limit` should be added before any public deployment.
- **No deployment configuration** — environment-specific configs (PM2, Docker, reverse proxy) are out of scope.

---

## Screenshots

**Dashboard** — status overview, upcoming deadlines, and overdue items

![Dashboard](screenshots/dashboard.png)

**Applications list** — search bar, status filter chips, sort control

![Applications list](screenshots/applications-list.png)

**New application form** — inline create form with all fields

![New application form](screenshots/applications-form.png)

---

## AI Development Experience

### 1. Spec and architecture design
Used Kiro to generate the full requirements document, API design, folder structure, and task breakdown before writing any code. Independently reviewed every decision — data models, the statusHistory sub-array approach, JWT flow, and the six-status enum — and confirmed they matched the problem statement.

### 2. Authentication implementation
Kiro scaffolded the User model, bcrypt pre-save hook, JWT middleware, and auth controller. I verified the password hashing salt rounds (10), confirmed the JWT payload contains only the user ID, and tested register and login manually via the browser to confirm tokens were issued and stored correctly.

### 3. Application CRUD APIs and ownership enforcement
Kiro generated the Application model with the statusHistory sub-array and all five controller functions. I independently validated that the ownership check returns 403 on cross-user access, and confirmed the pre-save hook appended history entries correctly by inspecting the Atlas database directly after each status change.

### 4. Debugging test failures
Three test issues surfaced during the test run: Mongoose 9 async pre-save hooks do not accept a `next` callback (they return a Promise), `express-async-errors` double-patched Express routing under Jest and corrupted the `next` parameter, and dotenv was not loading before test modules. Kiro diagnosed each failure from the error trace and proposed the fixes — removing `next` from pre-save hooks, replacing `express-async-errors` with a plain `asyncHandler` wrapper, and adding a `jest.setup.js` setupFile. I verified each fix by reading the stack traces and confirming the root cause before accepting the change.

### 5. Security and correctness review
After the initial implementation Kiro audited five areas: regex injection in search (user input was passed directly to `new RegExp()` — fixed by escaping special characters), `user` and `statusHistory` field injection on create/update (confirmed safe — whitelist approach already excluded them), missing test URI guard (added early throw in `jest.setup.js` if `TEST_MONGODB_URI` is missing or equals `MONGODB_URI`), overdue logic (spec says Saved only but code included Applied — corrected), and Vite proxy configuration (confirmed correct). I verified each finding by reading the relevant code and running the tests after each fix.
