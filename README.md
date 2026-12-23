# CivicShield CRS — Crime Reporting System

![React](https://img.shields.io/badge/Frontend-React_19_(CRA)-61DAFB?style=flat-square&logo=react&logoColor=black)
![Material UI](https://img.shields.io/badge/UI-Material_UI_7-007FFF?style=flat-square&logo=mui&logoColor=white)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/API-Express_5-000000?style=flat-square&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite_3-003B57?style=flat-square&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT_%2B_bcryptjs-0F172A?style=flat-square)
![Cloudinary](https://img.shields.io/badge/Storage-Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![SendGrid](https://img.shields.io/badge/Email-SendGrid-1A82E2?style=flat-square&logo=twilio-sendgrid&logoColor=white)
![JavaScript](https://img.shields.io/badge/Language-JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

A full-stack, role-based **Crime Reporting System (CRS)** that enables citizens to securely submit incident reports with mandatory GPS verification and digital evidence, track case progress through a unique reference ID, and view full audit timelines—while authorized **Police Officers** and **Administrators** manage investigations through a protected dashboard with automated email notifications.

---

## Local Development Login Credentials (Police & Admin)

> **Important:** These accounts are for **local development/demo only** (`backend/database/crs.db`). Change these passwords before deploying to any public environment.

| Role | Username | Email | Password |
| --- | --- | --- | --- |
| **Admin (Demo)** | `nikita` | `nikitamehra767@gmail.com` | `nikita@987` |
| **Police Officer** | `dev_police` | `police.dev@civicshield.local` | `Crs!mJLHanvR8-qUl9UA9a` |
| **Backup Dev Admin** | `dev_admin` | `admin.dev@civicshield.local` | `Crs!ALb9kbMZXhIuxC3c9a` |

*(Complaint alert emails are also routed to `nikitamehra767@gmail.com`. Because email addresses must be unique in SQLite, `nikitamehra767@gmail.com` is assigned to the Admin account; use `dev_police` for separate Police login testing. If running on a fresh database, run `cd backend; npm.cmd run seed:dev`.)*

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Architecture Diagram](#architecture-diagram)
- [Technology Stack](#technology-stack)
- [Folder Structure](#folder-structure)
- [Installation & Setup (Windows PowerShell)](#installation--setup-windows-powershell)
- [SQLite Database Setup & Schema](#sqlite-database-setup--schema)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Authentication & Account Setup](#authentication--account-setup)
- [Mandatory GPS Complaint Submission](#mandatory-gps-complaint-submission)
- [Evidence Upload](#evidence-upload)
- [Complaint Tracking & Dashboard Guide](#complaint-tracking--dashboard-guide)
- [Police/Admin Email Notifications](#policeadmin-email-notifications)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security Details](#security-details)
- [Troubleshooting](#troubleshooting)
- [Future Enhancements](#future-enhancements)
- [Contributing & License](#contributing--license)

---

## Project Overview

CivicShield CRS streamlines communication between citizens and law enforcement/administrative responders:

- **Citizens** register publicly (strictly assigned the `citizen` role), file multi-step crime reports with mandatory GPS coordinates and optional evidence, receive a reference ID (`CRS-YYYY-XXXXXX`), and track status updates and officer remarks.
- **Police Officers & Administrators** authenticate into a role-protected case management dashboard backed by real database records, inspect attached evidence and GPS map links, update statuses/assignments/remarks, and review every logged activity event.

---

## Features

- **Role-Based Authentication & Security**: `bcryptjs` password hashing (cost `12`), JWT sessions (`24h` expiry), backend RBAC (`citizen`, `police`, `admin`), IDOR protection, `helmet` headers, `express-rate-limit`, and `express-validator`.
- **4-Step Crime Reporting Wizard**:
  1. **Crime Information** — title, category, optional incident date/time, detailed description.
  2. **Verify Incident Location (Mandatory GPS)** — browser `navigator.geolocation` with high accuracy, latitude/longitude/accuracy display, `Location Verified` badge, error recovery with retry, plus address/landmark context.
  3. **Evidence Upload** — optional validated attachment (`JPG`, `PNG`, `WEBP`, `PDF`, `MP4`, `MOV`, `WEBM`, max 10 MB) via Cloudinary with live image preview and upload progress.
  4. **Review & Submit** — review/edit all steps, duplicate-submit protection, instant reference ID confirmation.
- **Persistent SQLite Storage**: Auto-initialized permanent database file at `backend/database/crs.db` with WAL mode, foreign keys enabled, backward-compatible column checks, and query indexes.
- **Citizen Tracking Dashboard**: KPI cards, search by reference ID / title / category / location, status filters, evidence access, and case activity timeline.
- **Police / Admin Dashboard**: Real-data analytics cards, category breakdown, multi-filter search (text, status, category, date range), pagination, Google Maps GPS links, authorized evidence preview, and status/remarks/assignment management.
- **SendGrid Email Notifications**: Professional responsive HTML + plain-text email sent **only after** a complaint is saved to SQLite, with delivery status (`sent` / `failed` / `skipped`) persisted on each complaint record.
- **Informational & Policy Pages**: Citizen Services, Cyber Crime Awareness (`1930` / `cybercrime.gov.in`), Law & RTI Information (`rtionline.gov.in`), Privacy Policy, Terms & Conditions, and Accessibility Statement.

---

## Screenshots

> Add your screenshots to a `docs/screenshots/` folder and link them here:
>
> - `Landing Page` — Hero section, core service cards, and emergency helpline modal
> - `4-Step Complaint Form` — Mandatory **Verify Incident Location** GPS verification UI
> - `Citizen Dashboard` — Personal complaint tracking, KPIs, and activity timeline
> - `Police/Admin Dashboard` — Real-time case table, filters, analytics, and status management

---

## Architecture Diagram

```mermaid
flowchart LR
    Citizen["Citizen Browser (React 19 + MUI 7)"]
    Officer["Police / Admin Browser (React 19 + MUI 7)"]
    API["Express 5 REST API (Node.js)"]
    Auth["JWT + RBAC + Rate Limiter + Validator"]
    DB[("SQLite Database\nbackend/database/crs.db")]
    Cloud["Cloudinary\n(Evidence Storage)"]
    SG["SendGrid\n(Email Notifications)"]

    Citizen -->|"HTTPS / Bearer JWT"| API
    Officer -->|"HTTPS / Bearer JWT"| API
    API --> Auth
    Auth --> DB
    API -->|"Validated Upload (<=10MB)"| Cloud
    API -->|"After DB Save Only"| SG
```

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19 (Create React App, JavaScript), React Router 7, Material UI 7, Axios |
| **Backend** | Node.js, Express 5, JavaScript |
| **Database** | SQLite 3 (`sqlite3`), WAL mode, foreign keys enforced |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Security & Validation** | `helmet`, `cors`, `express-rate-limit`, `express-validator` |
| **File Uploads** | `multer`, `multer-storage-cloudinary`, `cloudinary` |
| **Email Service** | `@sendgrid/mail` |
| **Testing** | Node.js built-in test runner (`node --test`) |

---

## Folder Structure

```text
Crime-Reporting-System-main/
├── backend/
│   ├── config/
│   │   └── env.js                # Environment parsing, CORS origins, JWT/email/Cloudinary config
│   ├── database/
│   │   └── crs.db                # Permanent SQLite database file (auto-created on startup)
│   ├── middleware/
│   │   ├── auth.js               # JWT authenticate & role-based authorize middleware
│   │   └── upload.js             # Multer + Cloudinary validation (type, extension, 10 MB limit)
│   ├── routes/
│   │   ├── auth.js               # /register, /login, /auth/me, /admin/users
│   │   └── complaints.js         # Complaint CRUD, mandatory GPS check, analytics, audit history
│   ├── scripts/
│   │   └── seedDevUsers.js       # Development-only staff account seed script (refuses production)
│   ├── tests/
│   │   └── api.test.js           # End-to-end SQLite, auth, GPS, email & security tests
│   ├── utils/
│   │   ├── email.js              # SendGrid HTML/text template, retry & delivery tracking
│   │   └── errors.js             # Structured error logging & HTTP mapping
│   ├── .env.example
│   ├── db.js                     # SQLite connection, WAL, foreign keys, ensureSchema() & indexes
│   ├── index.js                  # Express app entrypoint & /api/health
│   ├── package.json
│   └── schema.sql                # Reference SQLite DDL schema
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/           # Navbar, AlertSlider, BottomHelpline, Footer, ComplaintForm, StatusBadge, ComplaintDetailDialog
│   │   ├── context/
│   │   │   └── AuthContext.js    # JWT session verification (/api/auth/me) & auth state
│   │   ├── pages/                # LandingPage, LoginPage, RegisterPage, CitizenComplaintsPage, DashboardPage, info & policy pages
│   │   ├── services/
│   │   │   └── api.js            # Centralized Axios instance & API wrappers
│   │   ├── App.js                # Routing & ProtectedRoute guards
│   │   ├── index.js
│   │   └── theme.js              # CivicShield navy/red MUI theme
│   ├── .env.example
│   ├── package.json
│   └── vercel.json               # SPA routing config for Vercel
├── .gitignore
└── README.md
```

---

## Installation & Setup (Windows PowerShell)

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- No separate MySQL server is required — SQLite runs embedded using `backend/database/crs.db`.

### 1. Clone and Install Dependencies

```powershell
git clone <your-repo-url>
cd Crime-Reporting-System-main

# Install backend dependencies
cd backend
npm.cmd install

# Install frontend dependencies
cd ..\frontend
npm.cmd install
```

### 2. Configure Environment Files

```powershell
# Backend env
Copy-Item backend\.env.example backend\.env

# Frontend env
Copy-Item frontend\.env.example frontend\.env
```

Edit `backend\.env` with your local `JWT_SECRET` (and optional Cloudinary/SendGrid credentials).

---

## SQLite Database Setup & Schema

- **Permanent Database Location:** `backend/database/crs.db` (configurable via `SQLITE_DB_PATH` in `backend/.env`).
- The directory and `.db` file are created **automatically** when the backend starts (`db.ensureSchema()`).
- Foreign keys (`PRAGMA foreign_keys = ON`) and Write-Ahead Logging (`PRAGMA journal_mode = WAL`) are enabled automatically.
- Startup prints the exact resolved database file path:
  ```text
  ✅ SQLite connected (<absolute-path>\backend\database\crs.db) and schema verified.
  ```
- Note: `:memory:` is used **only** inside automated unit tests (`backend/tests/api.test.js`), never by the application server.

### Tables

1. **`Users`** — `user_id`, `username` (UNIQUE), `password` (bcrypt hash), `email` (UNIQUE), `full_name`, `role` (`citizen` | `police` | `admin`), `created_at`
2. **`Complaints`** — `complaint_id`, `reference_id` (UNIQUE), `user_id` (FK -> `Users`), `title`, `category`, `description`, `incident_date`, `location`, `city`, `state`, `latitude`, `longitude`, `evidence_url`, `evidence_name`, `evidence_public_id`, `status` (`Pending` | `In Progress` | `Resolved` | `Rejected`), `remarks`, `assigned_to`, `email_notification_status`, `email_notification_error`, `created_at`, `updated_at`
3. **`ComplaintHistory`** — `history_id`, `complaint_id` (FK -> `Complaints`), `changed_by`, `old_status`, `new_status`, `remarks`, `created_at`

### Indexes

- `idx_complaints_user_id` on `Complaints(user_id)`
- `idx_complaints_status` on `Complaints(status)`
- `idx_complaints_reference_id` on `Complaints(reference_id)`
- `idx_history_complaint_id` on `ComplaintHistory(complaint_id)`

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Server port (default: `5000`) |
| `NODE_ENV` | No | `development` or `production` (`JWT_SECRET` required in production) |
| `SQLITE_DB_PATH` | No | Path to SQLite file (default: `./database/crs.db`) |
| `JWT_SECRET` | Yes (prod) | Secret key used to sign/verify JWTs |
| `JWT_EXPIRES_IN` | No | Token lifetime (default: `24h`) |
| `FRONTEND_URL` | No | Frontend base URL used in email dashboard links (default: `http://localhost:3000`) |
| `CORS_ORIGINS` | No | Comma-separated allowed origins |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For uploads | Cloudinary API secret |
| `SENDGRID_API_KEY` | For email | SendGrid API key |
| `EMAIL_FROM` | For email | Verified SendGrid sender address (also supports `SENDER_EMAIL`) |
| `POLICE_NOTIFICATION_EMAIL` | No | Comma-separated police alert recipient emails |
| `ADMIN_NOTIFICATION_EMAIL` | No | Comma-separated admin alert recipient emails (dev default: `nikitamehra767@gmail.com` when no recipients are set) |
| `DEV_ADMIN_USERNAME` | Seed only | Optional override for dev admin username (default: `dev_admin`) |
| `DEV_ADMIN_EMAIL` | Seed only | Optional override for dev admin email (default: `nikitamehra767@gmail.com`) |
| `DEV_ADMIN_PASSWORD` | Seed only | Optional initial dev admin password (auto-generated if blank) |
| `DEV_POLICE_USERNAME` | Seed only | Optional override for dev police username (default: `dev_police`) |
| `DEV_POLICE_EMAIL` | Seed only | Optional override for dev police email (default: `police.dev@civicshield.local`) |
| `DEV_POLICE_PASSWORD` | Seed only | Optional initial dev police password (auto-generated if blank) |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `REACT_APP_API_URL` | No | Backend base URL (defaults to `http://localhost:5000` on localhost, `https://crime-backend-ptv8.onrender.com` otherwise) |

---

## Running the Application

Open two PowerShell terminals:

```powershell
# Terminal 1 — Start Backend (http://localhost:5000)
cd backend
npm.cmd start
```

```powershell
# Terminal 2 — Start Frontend (http://localhost:3000)
cd frontend
npm.cmd start
```

Verify backend health:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

---

## API Documentation

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & SQLite connectivity check (`200 ok` / `503 degraded`) |
| `POST` | `/api/register` | Public | Register a new citizen account (`role` forced to `citizen`) |
| `POST` | `/api/login` | Public | Authenticate by username or email and receive JWT + sanitized user |
| `GET` | `/api/auth/me` | Authenticated | Verify session and return current user profile |
| `POST` | `/api/admin/users` | Admin | Provision `citizen`, `police`, or `admin` accounts |
| `POST` | `/api/complaints` | Citizen | Submit complaint (mandatory valid GPS + optional evidence) |
| `GET` | `/api/complaints/my` | Authenticated | List own complaints (supports `search` and `status` query params) |
| `GET` | `/api/complaints/citizen/:userId` | Owner / Officer | Fetch complaints for a user (IDOR-protected) |
| `GET` | `/api/complaints` | Police / Admin | Paginated list, filters (`search`, `status`, `category`, `from`, `to`, `page`, `limit`), and real DB analytics |
| `GET` | `/api/complaints/:id` | Owner / Officer | Fetch complaint details and `ComplaintHistory` timeline |
| `GET` | `/api/complaints/:id/evidence` | Owner / Officer | Authorized evidence URL lookup |
| `PUT` | `/api/complaints/status/:id` | Police / Admin | Update status, `remarks`, and `assigned_to` (writes audit log) |

---

## Authentication & Account Setup

### Citizen Registration & Login

- Public registration (`POST /api/register`) validates full name, email, username, and password (`>= 8` chars, at least one letter and one number) and **always creates a `citizen` account**.
- Login (`POST /api/login`) accepts either **username** or **email**.

### Police & Admin Login Setup (Development Only)

No passwords are hardcoded in the repository. Run the development-only seed script:

```powershell
cd backend
npm.cmd run seed:dev
```

- **Configured Demo Admin Email:** `nikitamehra767@gmail.com` (default in `seedDevUsers.js` when creating a fresh database).
  - *Note:* If `nikitamehra767@gmail.com` already exists in your local database as a `citizen` account, the seed script will safely **skip** overwriting it to preserve existing data and avoid changing user roles unexpectedly.
- **Configured Dev Police Username/Email:** `dev_police` / `police.dev@civicshield.local`.
- **Initial Password:** Set `DEV_ADMIN_PASSWORD` / `DEV_POLICE_PASSWORD` in `backend/.env` before running `npm.cmd run seed:dev`, or leave them blank to have the script generate strong one-time random passwords printed once in the terminal.
- **Production Guard:** `seedDevUsers.js` refuses to run when `NODE_ENV=production`.
- **Adding Additional Police/Admin Accounts:** Signed-in `admin` users can create privileged accounts via `POST /api/admin/users`.

---

## Mandatory GPS Complaint Submission

- Citizens **must** grant browser location permission (`navigator.geolocation.getCurrentPosition` with `enableHighAccuracy: true`, `timeout: 15000`, `maximumAge: 0`).
- Browser GPS requires a secure context (**HTTPS** in production or `localhost` in development).
- After capture, the **Verify Incident Location** panel displays:
  - **Location Verified** badge
  - **Latitude**, **Longitude**, and **Accuracy** (in meters)
  - **Refresh Location** and **Preview on Map** buttons
- If permission is denied or unavailable, clear instructions and a **Retry Location** button are shown.
- Step 2 cannot advance and Step 4 cannot submit without valid coordinates.
- The backend independently rejects missing, partial, non-numeric, or out-of-range coordinates (`-90..90`, `-180..180`) with `400 Bad Request` while accepting valid `0` coordinates.

---

## Evidence Upload

- Optional attachment field (`evidence`) supports: `JPG`, `JPEG`, `PNG`, `WEBP`, `PDF`, `MP4`, `MOV`, `WEBM` (max **10 MB**).
- Validated by MIME type and file extension on both frontend and backend.
- Stored securely in Cloudinary (`crime_evidence` folder). If Cloudinary credentials are missing, uploading an attachment returns `503` with a clear configuration message, while complaints without attachments still submit normally.

---

## Complaint Tracking & Dashboard Guide

- **Citizen Dashboard (`/`, `/track`)**: Displays total/pending/in-progress/resolved counts, search & status filter, inline evidence links, and a details dialog with full `ComplaintHistory` timeline.
- **Police/Admin Dashboard (`/`, `/dashboard`)**: Displays real-data KPI cards, category distribution bars, multi-filter search, pagination, Google Maps GPS links, image evidence preview, and a status/remarks/assignment update form that logs every change to `ComplaintHistory`.

---

## Police/Admin Email Notifications

- Triggered **only after** the complaint is successfully inserted into SQLite.
- Sends a responsive navy/blue HTML email with plain-text fallback:
  - **Subject:** `New Crime Complaint Registered | CRS - [Reference ID]`
  - Includes reference ID, title, category, status, reporter name, incident location, incident date/time, submission timestamp, evidence notice (no private public URLs), description, and officer dashboard link.
- **Recipients:** Union of `POLICE_NOTIFICATION_EMAIL`, `ADMIN_NOTIFICATION_EMAIL`, and email addresses of `police`/`admin` accounts in `Users`.
- **Failure Handling:** Retries once on transient errors, persists `email_notification_status` (`sent` / `failed` / `skipped`) and `email_notification_error` in `Complaints`, and **never loses a saved complaint** if SendGrid fails or is unconfigured.

---

## Testing

### Backend SQLite Integration, Auth, GPS, Email & Security Tests

```powershell
cd backend
npm.cmd test
```

### Frontend Production Build

```powershell
cd frontend
npm.cmd run build
```

---

## Deployment

### Frontend (Vercel)

- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `build`
- **Environment Variable:** `REACT_APP_API_URL=https://<your-backend-url>`
- SPA fallback routing is configured in `frontend/vercel.json`.

### Backend (Render / Node Host)

- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- Configure all required environment variables in your host dashboard and attach persistent disk storage for `SQLITE_DB_PATH` (e.g. `./database/crs.db`) so SQLite data survives restarts and redeploys.

---

## Security Details

- Passwords hashed with `bcryptjs` (never returned in API responses or logs).
- Public registration strictly enforces `role = 'citizen'`.
- Protected routes validate JWT signature and expiry on the backend; frontend `localStorage` roles are never trusted for authorization.
- Strict ownership checks prevent IDOR access on complaint and evidence routes.
- All SQLite queries use parameterized placeholders (`?`).
- `helmet` security headers, origin-checked CORS, and rate limiting (`300 req / 15 min` general, `25 req / 15 min` on `/api/login` and `/api/register`).

---

## Troubleshooting

- **`PowerShell: npm.ps1 cannot be loaded`**: Use `npm.cmd` instead of `npm` (e.g., `npm.cmd start`, `npm.cmd test`).
- **`SENDGRID_API_KEY is missing` warning**: Expected until you configure `SENDGRID_API_KEY` and a verified `EMAIL_FROM` in `backend/.env`. Complaints still save normally (`email_notification_status = 'skipped'`).
- **Browser denies GPS**: Click the lock/site-settings icon in your browser address bar, allow **Location**, ensure you are on `localhost` or `https://`, and click **Retry Location**.
- **CORS blocked error**: Add your frontend origin to `CORS_ORIGINS` in `backend/.env` and restart the backend.

---

## Future Enhancements

- In-app real-time notifications (WebSockets / SSE)
- Password reset flow via verified email tokens
- Admin UI page for managing police/admin user accounts (`POST /api/admin/users`)
- Exportable PDF/CSV case summary reports

---

## Contributing & License

Pull requests and issue reports are welcome. Please do not commit `.env` files, secrets, or `*.db` / `*.sqlite` database files. This project is provided under the ISC License (see `backend/package.json`).
