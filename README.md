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
Tests:       30 passed, 30 total
```

---

## Known Limitations

- **JWT storage** — tokens are kept in `localStorage`. A production deployment should use `httpOnly` cookies to reduce XSS exposure.
- **No token revocation** — logging out removes the token from the client only; the token remains valid on the server until it expires (7 days). A token blacklist or short expiry with refresh tokens would address this.
- **No pagination** — the application list endpoint returns all results. Large datasets would need cursor- or offset-based pagination.
- **No deployment configuration** — environment-specific configs (PM2, Docker, reverse proxy) are out of scope.

---

## Screenshots

**Login** — split layout with hero panel and sign-in form

![Login](screenshots/login_page.png)

**Register** — account creation with confirm password field

![Register](screenshots/registration_page.png)

**Dashboard** — greeting banner, status overview, upcoming deadlines, overdue items

![Dashboard](screenshots/dashboard.png)

**Applications list** — search bar, status filter chips, sort control

![Applications list](screenshots/application-list.png)

**New application form** — inline create form with all fields

![New application form](screenshots/application-form.png)

---

## AI Development Experience

This project was developed using **Code0 (CodeZero)** — the Frigga VS Code extension — as the primary AI development tool. Below are five specific tasks where Code0 was used, what it helped with, what was independently verified, and the final outcome.

---

### Task 1 — Application planning and architecture design

**How Code0 helped:**
Used Code0 to generate the full project structure before writing any code. Asked it to design a folder layout for a MERN application with separate `server/` and `client/` directories, suggest appropriate middleware, and define the data models for `User` and `Application` including the `statusHistory` sub-array for tracking status changes over time.

**What I independently verified:**
Reviewed the proposed `Application` schema and confirmed the `statusHistory` sub-array design was the right approach (embedding history inside the document rather than a separate collection) given the read pattern — history is always fetched with the application, never queried independently. Also confirmed the six status values matched the problem requirements.

**Outcome:**
Clean monorepo structure with `server/config`, `models`, `middleware`, `controllers`, `routes`, `tests` and `client/src/context`, `services`, `components`, `pages` — all matching professional MERN conventions.

---

### Task 2 — Backend API development

**How Code0 helped:**
Used Code0 to generate the Express route handlers for all five application endpoints (create, list, get, update, delete) and the dashboard aggregation endpoint. Also used it to scaffold the JWT authentication middleware (`auth.js`) and the central error handler that maps Mongoose validation errors, CastErrors, duplicate key errors, and JWT errors to correct HTTP status codes.

**What I independently verified:**
- Confirmed the `dashboard` route is registered **before** `/:id` in the router to prevent Express treating `dashboard` as an ObjectId parameter
- Verified the ownership check (`assertOwner`) throws 403 and not 404, so attackers cannot enumerate other users' application IDs
- Checked that `updateApplication` uses a fixed whitelist of allowed fields so `user` and `statusHistory` cannot be overwritten via the request body

**Outcome:**
9 fully working API endpoints with consistent `{ success, message, data }` response envelope, correct status codes, and ownership enforcement on every operation.

---

### Task 3 — Debugging test failures

**How Code0 helped:**
After writing the Jest + Supertest test suite, three failures appeared that were non-obvious. Used Code0 to analyse the error traces:
1. `"next is not a function" at model.next (User.js:33)` — Mongoose 9 async pre-save hooks return a Promise; they do not accept a `next` callback
2. `express-async-errors` double-patched Express routing under Jest when `server.js` was required multiple times, corrupting the `next` parameter
3. `dotenv` was not loading before Jest required test modules, so `TEST_MONGODB_URI` was undefined at the point `beforeAll` read it

**What I independently verified:**
Read each stack trace myself before accepting the fix. For issue 1, confirmed in the Mongoose 9 changelog that async middleware no longer needs `next()`. For issue 2, reproduced the corruption by logging `typeof next` inside a route handler under test. For issue 3, confirmed the fix by logging `process.env.TEST_MONGODB_URI` at the top of a test file.

**Outcome:**
All three issues resolved — removed `next` from pre-save hooks, replaced `express-async-errors` with a plain `asyncHandler` wrapper, added `jest.setup.js` as a Jest `setupFiles` entry. 27 tests passing.

---

### Task 4 — Security review and bug fixes

**How Code0 helped:**
After the initial implementation, used Code0 to audit five specific areas:
1. **Regex injection** — search input was passed directly to `new RegExp(search, 'i')`. Characters like `(` and `+` cause invalid regexp errors or incorrect matches
2. **Field injection** — checked whether `user` or `statusHistory` could be overwritten via request body
3. **Test URI guard** — `jest.setup.js` had no check for missing or equal `TEST_MONGODB_URI`, so tests could silently run against the development database
4. **Overdue logic** — spec says status `Saved` only, but the query used `$in: ['Saved', 'Applied']`
5. **Rate limiting** — login and register endpoints had no brute-force protection

**What I independently verified:**
Tested the regex issue manually by sending `?search=(` and `?search=c%2B%2B` to the API and confirming the unescaped version threw a 500. Verified the overdue fix by creating an `Applied` application with a past deadline and confirming it did not appear in the dashboard overdue list. Reviewed the rate limiter configuration to confirm it uses `skip: () => process.env.NODE_ENV === 'test'` so tests are not affected.

**Outcome:**
All five issues fixed. User input is now escaped with `.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')` before being passed to `RegExp`. Overdue query uses `status: 'Saved'` only. Rate limiter applies 20 requests per 15 minutes per IP on all auth routes. Test suite expanded to 30 tests, all passing.

---

### Task 5 — React component development

**How Code0 helped:**
Used Code0 to generate the reusable `ApplicationForm` component (used for both create and edit), the `StatusHistory` component, and the `DashboardPage` with its three sections (status counts, upcoming deadlines, overdue). Also used it to implement the search/filter/sort controls in `ApplicationsPage` — specifically the multi-select status filter chips that toggle on click and immediately re-fetch from the API.

**What I independently verified:**
- Confirmed `ApplicationForm` correctly pre-fills fields when an `initial` prop is passed (edit mode) by testing edit on a real application and checking the form values matched the saved data
- Verified the status filter correctly sends comma-separated values as a query param and that the server's `$in` query returned only matching results
- Checked the `useCallback` + `useEffect` dependency array in `ApplicationsPage` to confirm search only fires on Enter/button click while filter and sort re-fetch immediately on change
