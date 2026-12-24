# Railway Deployment Guide — Crime Reporting System (CRS)

This guide explains how to deploy the **Crime Reporting System** (`frontend/` + `backend/`) on **Railway** as **two separate services from the same GitHub repository**, resolving the root `BUILD_IMAGE` / Railpack detection failure.

---

## Why the Root Build Failed

The repository is a monorepo with two separate Node.js applications:
- `frontend/` — **React 19 (Create React App, `react-scripts` 5.0.1)**
- `backend/` — **Node.js + Express 5 + SQLite 3**

There is no root `package.json`. When Railway attempts to build from `/` without specifying a **Root Directory**, Railpack cannot detect which app to build.

The fix is to deploy **two Railway services** from the same repository, pointing each service's **Root Directory** to `/backend` and `/frontend`. Both directories now include explicit `railway.json` files.

---

## Important Note on Environment Variable Name

Because `frontend/` uses **Create React App (`react-scripts`)** and **NOT Vite**, frontend environment variables **must** use the `REACT_APP_` prefix:
- Use: **`REACT_APP_API_URL`**
- Do **not** use: `VITE_API_URL` (Create React App ignores `VITE_*` variables)

---

## Step 1: Create a Railway Project & Deploy the Backend Service

1. Go to [railway.app](https://railway.app) and click **New Project → Deploy from GitHub repo**.
2. Select **`NikitaMehra884/Crime-Reporting-System`**.
3. Open the newly created service → **Settings**:
   - **Service Name:** `crs-backend`
   - **Root Directory:** `/backend`
   - **Build Command:** `npm install` (auto-loaded from `backend/railway.json`)
   - **Start Command:** `npm start` (runs `node index.js`, binds to `0.0.0.0:$PORT`)
   - **Healthcheck Path:** `/api/health`

### Step 1.1: Attach Persistent Volume for SQLite (CRITICAL)

Without a persistent volume, SQLite data inside the container is lost on every redeploy or restart.

1. In `crs-backend`, go to **Volumes** → **Add Volume** (or right-click canvas → **Volume**).
2. Set the **Mount Path** to:
   ```text
   /app/database
   ```
3. Make sure `SQLITE_DB_PATH` is set to:
   ```text
   /app/database/crs.db
   ```
   The backend automatically creates the directory, `crs.db`, all tables (`Users`, `Complaints`, `ComplaintHistory`), and indexes on startup.

### Step 1.2: Configure Backend Environment Variables

In `crs-backend` → **Variables**, add:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `JWT_SECRET` | Strong random secret (e.g. generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `JWT_EXPIRES_IN` | `24h` |
| `SQLITE_DB_PATH` | `/app/database/crs.db` |
| `FRONTEND_URL` | `https://<your-frontend-domain>.up.railway.app` (update after Step 2) |
| `CORS_ORIGINS` | `https://<your-frontend-domain>.up.railway.app` (comma-separated if adding more origins) |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |
| `SENDGRID_API_KEY` | Your SendGrid API key (optional; emails skipped if unset) |
| `EMAIL_FROM` | Your verified SendGrid sender email |
| `POLICE_NOTIFICATION_EMAIL` | Comma-separated police recipient emails (optional) |
| `ADMIN_NOTIFICATION_EMAIL` | Comma-separated admin recipient emails (optional) |

*(Do **not** set `PORT` manually — Railway injects `PORT` automatically.)*

### Step 1.3: Generate Backend Public Domain

1. Go to `crs-backend` → **Settings → Networking → Generate Domain**.
2. Copy the generated URL, e.g.:
   ```text
   https://crs-backend-production-xxxx.up.railway.app
   ```
3. Verify the health endpoint in your browser:
   ```text
   https://crs-backend-production-xxxx.up.railway.app/api/health
   ```
   Expected response:
   ```json
   {
     "status": "ok",
     "database": "connected",
     "dialect": "sqlite",
     "timestamp": "..."
   }
   ```

---

## Step 2: Deploy the Frontend Service

1. Inside the **same Railway project**, click **+ New → GitHub Repo**.
2. Select **`NikitaMehra884/Crime-Reporting-System`** again.
3. Open this new service → **Settings**:
   - **Service Name:** `crs-frontend`
   - **Root Directory:** `/frontend`
   - **Build Command:** `npm run build` (auto-loaded from `frontend/railway.json`)
   - **Start Command:** `npm run start:prod` (serves static `build/` with SPA fallback via `serve`)

### Step 2.1: Configure Frontend Environment Variables

In `crs-frontend` → **Variables**, add:

| Variable | Value |
| --- | --- |
| `REACT_APP_API_URL` | `https://crs-backend-production-xxxx.up.railway.app` *(NO trailing slash, NO `/api` suffix)* |

> **Note:** Create React App bakes `REACT_APP_API_URL` into the JavaScript bundle at **build time**. If you ever change `REACT_APP_API_URL`, trigger a **Redeploy** of `crs-frontend`.

### Step 2.2: Generate Frontend Public Domain

1. Go to `crs-frontend` → **Settings → Networking → Generate Domain**.
2. Copy the generated URL, e.g.:
   ```text
   https://crs-frontend-production-yyyy.up.railway.app
   ```

---

## Step 3: Wire CORS Between Frontend & Backend

1. Go back to **`crs-backend` → Variables**.
2. Update:
   - `FRONTEND_URL` = `https://crs-frontend-production-yyyy.up.railway.app`
   - `CORS_ORIGINS` = `https://crs-frontend-production-yyyy.up.railway.app`
3. Redeploy `crs-backend` so the new CORS origin is active.

---

## Step 4: Verify End-to-End in Production

1. Visit your frontend URL (`https://crs-frontend-production-yyyy.up.railway.app`).
2. Confirm citizen registration works and creates a user in `/app/database/crs.db`.
3. Sign in and verify `/api/auth/me` succeeds without CORS errors.
4. Submit a test complaint with GPS location (HTTPS on Railway satisfies the browser geolocation secure-context requirement).
5. Redeploy `crs-backend` and confirm the user and complaint still exist (verifies the `/app/database` volume mount).

---

## Step 5: Creating Production Admin / Police Accounts

`npm run seed:dev` intentionally refuses to run when `NODE_ENV=production`.
To create your first production admin/police account securely, run a one-time Node command in `crs-backend` via Railway CLI (`railway run`) or service shell using `bcryptjs`, and then use `POST /api/admin/users` (authenticated as that admin) for additional staff accounts.

---

## Security Checklist

- Real `.env` files and `*.db` / `*.sqlite` files are excluded in `.gitignore`.
- Never commit `JWT_SECRET`, `SENDGRID_API_KEY`, or `CLOUDINARY_API_SECRET`.
- Use HTTPS Railway domains (required for browser GPS capture).
- Do not expose backend secrets using `REACT_APP_*` variables.

---

## Local Verification Commands

```powershell
# Backend tests
cd backend
npm.cmd test

# Frontend production build
cd frontend
npm.cmd run build
```
