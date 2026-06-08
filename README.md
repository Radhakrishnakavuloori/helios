# Helios Website

Production-ready website with a frontend, backend API and PostgreSQL lead storage.

## Project Structure

```text
helios/
  frontend/
    index.html
    src/
    package.json
  backend/
    server.js
    package.json
    schema.sql
    .env.example
  render.yaml
```

## Frontend

The frontend is a Vite React app in `frontend/`.

Main routes:

- `/`
- `/platform`
- `/calculator`
- `/rebates`
- `/buildings`
- `/contact`
- `/admin`

For production, build the frontend first:

```bash
cd frontend
npm install
npm run build
```

The backend serves `frontend/dist` when it exists.

## Backend

The backend is an Express API that:

- Serves the frontend
- Accepts contact form submissions
- Stores leads in PostgreSQL

## Local Setup

Install Node.js 20 or newer first. This machine currently does not have `npm` available.

1. Start local PostgreSQL with Docker:

```bash
docker run --name helios-postgres \
  -e POSTGRES_USER=helios \
  -e POSTGRES_PASSWORD=helios_password \
  -e POSTGRES_DB=helios \
  -p 5433:5432 \
  -d postgres:16
```

2. Install frontend dependencies and build:

```bash
cd frontend
npm install
npm run build
```

3. Install backend dependencies:

```bash
cd backend
npm install
```

4. Create `backend/.env`:

```bash
cp .env.example .env
```

5. Set `DATABASE_URL` in `backend/.env`.

For the Docker PostgreSQL command above:

```text
DATABASE_URL=postgresql://helios:helios_password@localhost:5433/helios
DATABASE_SSL=false
FRONTEND_ORIGINS=http://localhost:4000
```

For a hosted PostgreSQL database:

```text
DATABASE_URL=postgresql://...
DATABASE_SSL=true
FRONTEND_ORIGINS=https://your-domain.com
```

6. Start the backend:

```bash
npm run dev
```

Open:

```text
http://localhost:4000
```

## API

```text
GET /api/health
POST /api/leads
GET /api/admin/leads
```

The backend creates the `leads` table automatically on startup. The table definition is also available in `backend/schema.sql`.

## Admin Portal

Open:

```text
http://localhost:4000/admin
```

Log in with the approved admin account configured in `backend/.env`.

For local development, configure your own admin login in `backend/.env`:

```text
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=change-this-password
```

Change this password before sharing the portal.

Approved admins are stored in the `admin_users` database table. The backend creates the first admin from `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` if that email does not already exist.

## Email Notifications

Lead email notifications are optional. Add SMTP settings to `backend/.env`:

```text
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
MAIL_FROM=Helios <leads@yourdomain.com>
LEAD_NOTIFY_TO=your-email@example.com
```

If SMTP is not configured, leads are still saved in PostgreSQL.

## Hosting Plan

Recommended standard deployment:

- App hosting: Render web service
- Database: Render PostgreSQL from `render.yaml`, or Supabase/Neon using `DATABASE_URL`
- Domain: connect after the service is live

This repo includes `render.yaml`, so Render can create the web service and PostgreSQL database from the project.

## Render Deployment Steps

1. Push the `helios` folder to a GitHub repository.
2. In Render, create a new Blueprint from the repository.
3. Render will read `render.yaml`.
4. Deploy the `helios-web` service.
5. After the final URL is known, update `FRONTEND_ORIGINS` if the URL is different from the default in `render.yaml`.
6. Test:

```text
https://your-render-url/api/health
```

7. Submit the contact form and confirm the lead appears in the PostgreSQL `leads` table.
