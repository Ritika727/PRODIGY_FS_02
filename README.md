<<<<<<< HEAD
# Employee Management System (Admin CRUD + Auth)

A full-stack web app where authenticated admins can Create, Read, Update, and
Delete employee records, with role-based access control and server-side
validation protecting the data.

## Tech Stack
- **Frontend:** HTML, CSS, plain (vanilla) JavaScript
- **Backend:** Node.js + Express
- **Database:** MySQL (via XAMPP / phpMyAdmin)
- **Auth:** JWT stored in an httpOnly cookie + bcrypt password hashing
- **Validation:** express-validator (server-side)

## Folder Structure
```
employee-management-system/
├── backend/
│   ├── config/db.js              # MySQL connection pool
│   ├── controllers/              # Business logic for auth & employees
│   ├── middleware/                # JWT verification, RBAC, validation rules
│   ├── routes/                    # /api/auth and /api/employees endpoints
│   ├── database/schema.sql        # Run this to create your DB
│   ├── scripts/createAdmin.js     # Seeds your first admin login
│   ├── server.js                  # App entry point
│   └── .env.example
└── frontend/
    ├── index.html                 # Login page
    ├── dashboard.html             # Employee CRUD dashboard
    ├── css/style.css
    └── js/ (login.js, dashboard.js)
```

## Setup Steps

### 1. Database
1. Start Apache + MySQL in XAMPP.
2. Open phpMyAdmin, go to the SQL tab, and run everything in
   `backend/database/schema.sql`. This creates the `employee_management`
   database with three tables: `admins`, `departments`, `employees`.

### 2. Backend
```bash
cd backend
npm install
copy .env.example .env      # (on Windows; use `cp` on Mac/Linux)
```
Edit `.env` — at minimum set `JWT_SECRET` to a long random string, and adjust
`DB_PASSWORD` if your XAMPP MySQL root user has one.

Create your first admin login:
```bash
npm run seed
```
This prints a login email/password to your terminal (default:
`admin@example.com` / `Admin@123` unless you changed the `SEED_ADMIN_*`
values in `.env`).

Start the server:
```bash
npm run dev
```
It runs on `http://localhost:5000`.

### 3. Frontend
Open `frontend/index.html` with VS Code's **Live Server** extension
(so it runs on `http://127.0.0.1:5500`, matching the CORS setting in
`server.js`). Log in with the admin credentials from the seed step.

If Live Server uses a different port, update the `origin` value in
`backend/server.js`.

## How It Works

**1. Login flow**
The admin submits email + password on `index.html`. The backend looks up the
admin by email, uses `bcrypt.compare()` to check the password against the
stored hash (the plain password is never stored anywhere), and if it matches,
signs a JWT containing the admin's id, username, and role. That JWT is sent
back as an **httpOnly cookie** — meaning frontend JavaScript can never read
or steal it, which protects against XSS-based token theft.

**2. Staying logged in**
Every subsequent request from the browser automatically includes that cookie
(because `fetch` calls use `credentials: 'include'`). A middleware called
`verifyToken` runs on every protected route, reads the cookie, verifies the
JWT signature and expiry, and attaches the decoded admin info to
`req.admin`. If the token is missing or invalid, the request is rejected
with 401 before it ever reaches the actual route logic.

**3. Role-based access control (RBAC)**
The `admins` table has a `role` column (`admin` or `hr`). A second
middleware, `authorizeRoles(...)`, checks `req.admin.role` against an allowed
list for that specific route. In this project: both roles can create and
update employees, but **only `admin` can delete** — modeling a realistic
"HR staff shouldn't be able to permanently delete records" policy. The
frontend also hides the Delete button for non-admins, but that's just UX —
the real enforcement is server-side, since a user could otherwise call the
API directly.

**4. Validation (two layers)**
- *Client-side* (`dashboard.js`): checks required fields, email format, and
  positive salary before even sending the request, so the user gets instant
  feedback.
- *Server-side* (`express-validator` rules in `validate.middleware.js`):
  the same checks are repeated on the backend, because client-side checks
  can be bypassed entirely (e.g. by calling the API directly with a tool
  like Postman). This is the layer that actually protects the data.

**5. CRUD operations**
- `GET /api/employees` — lists all employees, joined with their department
  name, with optional `search`, `department_id`, and `status` filters.
- `GET /api/employees/:id` — fetches one employee (used to pre-fill the edit form).
- `POST /api/employees` — creates a new employee after validation, and
  checks the email isn't already used.
- `PUT /api/employees/:id` — updates an employee, with the same validation
  and a duplicate-email check that excludes the employee's own record.
- `DELETE /api/employees/:id` — removes the record (admin-only).

**6. Frontend rendering**
`dashboard.js` never uses a framework — it uses `fetch()` to call the API,
then manually builds table rows with `document.createElement`/`innerHTML`
and re-renders the table whenever data changes (after add/edit/delete, or
when a filter changes). All employee data is passed through an
`escapeHtml()` helper before being inserted into the page, so stored data
can't be used to inject scripts into your own dashboard.

## Possible Next Steps (if you want to extend it further)
- Add pagination to the employee table for large datasets.
- Switch hard deletes to a "soft delete" (just flipping `status` to
  `inactive`) so records aren't permanently lost.
- Add an audit log table tracking which admin changed which record and when.
- Add a "Departments" management screen (currently departments are
  read-only via the seed data).
=======
# PRODIGY_FS_02
Task 2 - Employee Management System with CRUD Operations 
>>>>>>> ad71b6a999bef00ba1c2b9374898d7d949ffcc68
