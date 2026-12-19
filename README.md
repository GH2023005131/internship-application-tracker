# Internship Application Tracker

A full-stack web application that helps students track every internship they apply to — where they applied, the current status, upcoming deadlines, and a full history of status changes.

---

## Features

- **Authentication** — register, log in, log out; all data is private per user
- **Auth rate limiting** — login and registration are limited to 20 requests per 15 minutes per IP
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
internship-application-tracker/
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
Tests:       55 passed, 55 total
```

---

## Known Limitations

- **JWT storage** — tokens are kept in `localStorage`. A production deployment should use `httpOnly` cookies to reduce XSS exposure.
- **No token revocation** — logging out removes the token from the client only; the token remains valid on the server until it expires (7 days). A token blacklist or short expiry with refresh tokens would address this.
- **No pagination** — the application list endpoint returns all results. Large datasets would need cursor- or offset-based pagination.
- **No frontend tests** — the current automated test suite covers the server only.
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

The initial spec, folder scaffolding, and most of the backend and frontend implementation were done in **Kiro IDE**. **Code0** (the Frigga VS Code extension) was used in a separate session after the initial build, running three planned tasks on the existing codebase. Each task is documented below with what Code0 proposed, what I verified independently, and the actual outcome.

---

### Task 1 — Strengthening ownership and status history tests (Code0)

**What Code0 did:**
Code0 reviewed the existing POST and PUT application tests and identified that the forgery tests only checked the HTTP response — they did not query the database to confirm the persisted document still had the correct owner and unmodified status history. Code0 proposed strengthening both tests: the POST test now fetches the saved document and asserts `doc.user` equals User A's ID and `doc.statusHistory` contains only the one legitimate initial entry. The PUT test sends a body with forged `user` and `statusHistory` fields alongside a valid status change, then asserts the persisted document retained User A as owner and history shows only Applied → Interview.

**What I independently verified:**
Read both updated tests before accepting them. Confirmed the POST forgery test actually performs a `findById` on the saved document, not just reading the response body. Confirmed the PUT test performs a real status change alongside the forged fields so the test covers the legitimate path at the same time as the attack path.

**Outcome:**
`server/tests/application.test.js` updated. Test suite passed with 25 tests (commit `afe8dad`).

---

### Task 2 — Server-side date validation and field boundary checks (Code0)

**What Code0 did:**
Code0 audited `server/models/Application.js` and `server/controllers/applicationController.js` and identified three gaps: no rejection of impossible calendar dates like February 30 (Mongoose would silently cast these), no boundary tests for the existing `maxlength` limits on `company`, `role`, and `jobLink`, and no test confirming that non-HTTP/HTTPS job links are rejected. Code0 added a `validateApplicationDates` function to the controller that checks both `appliedDate` and `deadline` before Mongoose casting, including a leap-year-aware day-in-month check. It also added boundary tests covering exact-limit and just-over-limit values for each text field and confirmed the HTTP/HTTPS validator on `jobLink`.

**What I independently verified:**
Reviewed the date validation logic — specifically the leap year calculation (`year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)`) and the `daysInMonth` array — before accepting it. Confirmed the validator is called on both `createApplication` and `updateApplication`. Confirmed the existing model-level `maxlength` values and URL validator were left unchanged.

**Outcome:**
`server/controllers/applicationController.js` and `server/tests/application.test.js` updated. Impossible dates like `2025-02-30` now return 400. Test suite passed with 42 tests (commit `70252db`).

---

### Task 3 — Verifying the extracted filter component and fixing search clear (Code0)

**What Code0 did:**
Code0 reviewed `client/src/components/ApplicationFilters.jsx` and `client/src/pages/ApplicationsPage.jsx`. It confirmed the filter controls were already correctly extracted into a reusable controlled component with all state and handlers passed as props. It identified one behaviour gap: clearing the search input (when no status filter or sort was active) updated the input field but did not trigger a re-fetch, so the list stayed filtered until another action fired. Code0 added two lines to `ApplicationsPage.jsx` to re-fetch when the search is cleared in that case.

**What I independently verified:**
Reviewed the two-line fix and confirmed it only fires when `search` is empty and no other filters are active — it does not change the existing explicit-search-on-Enter or automatic-refetch-on-status-change behaviour. Ran the client production build to confirm no compilation errors.

**Outcome:**
`client/src/pages/ApplicationsPage.jsx` updated. Clearing a search-only filter now immediately refreshes the full list. Client production build passed (120 modules transformed, commit `f2da6d4`). Full server test suite passed with 55 tests.
