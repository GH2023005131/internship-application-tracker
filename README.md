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
│   ├── middleware/          JWT auth guard, central error handler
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
- A MongoDB Atlas account with two clusters (or two databases on one cluster):
  one for development, one for tests

---

## Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd internship-tracker

# 2. Install server dependencies
cd server
npm install

# 3. Configure environment variables
cp .env.example .env
# Open server/.env and fill in:
#   MONGODB_URI       — your Atlas connection string (dev database)
#   JWT_SECRET        — a long, random secret string
#   JWT_EXPIRES_IN    — e.g. 7d
#   TEST_MONGODB_URI  — your Atlas connection string (test database)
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

---

## Known Limitations

- **JWT storage** — tokens are kept in `localStorage`. A production deployment should use `httpOnly` cookies to reduce XSS exposure.
- **No token revocation** — logging out removes the token from the client only; the token remains valid on the server until it expires (7 days). A token blacklist or short expiry with refresh tokens would address this.
- **No pagination** — the application list endpoint returns all results. Large datasets would need cursor- or offset-based pagination.
- **No rate limiting** — the login and register endpoints have no brute-force protection. A library such as `express-rate-limit` should be added before any public deployment.
- **No deployment configuration** — environment-specific configs (PM2, Docker, reverse proxy) are out of scope.

---

## Screenshots

**Dashboard** — status overview, upcoming deadlines, and overdue items

![Dashboard]("C:\Users\akshi\OneDrive\Pictures\Screenshots\Screenshot 2026-12-17 231044.png")

**Applications list** — search bar, status filter chips, sort control

![Applications list]("C:\Users\akshi\OneDrive\Pictures\Screenshots\Screenshot 2026-12-17 231109.png")

**New application form** — inline create form with all fields

![New application form]("C:\Users\akshi\OneDrive\Pictures\Screenshots\Screenshot 2026-12-17 231148.png")

---

## AI Development Experience

> _To be filled in after completing the project._
