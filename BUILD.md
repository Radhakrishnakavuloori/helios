# Helios Manual Build and Setup Guide

This document explains how to set up, run, test and prepare the Helios website manually.

The project has two main parts:

```text
helios/
  frontend/
    index.html
  backend/
    server.js
    package.json
    schema.sql
    .env.example
```

The backend serves the frontend and also provides the form submission API. The form data is stored in PostgreSQL.

## 1. Required Software

Install these before running the project:

```text
Node.js 20 or newer
npm
Docker Desktop
```

Check whether they are installed:

```bash
node --version
npm --version
docker --version
```

If `node` or `npm` is missing on macOS, install Node with Homebrew:

```bash
brew install node
```

Docker is used to run PostgreSQL locally without installing Postgres directly on your Mac.

## 2. Project Location

Go to the project folder:

```bash
cd /Users/radhakrishnareddyykavuloori/css/helios
```

## 3. Start Local PostgreSQL

Run PostgreSQL in Docker:

```bash
docker run --name helios-postgres \
  -e POSTGRES_USER=helios \
  -e POSTGRES_PASSWORD=helios_password \
  -e POSTGRES_DB=helios \
  -p 5433:5432 \
  -d postgres:16
```

What this does:

```text
--name helios-postgres          Names the container
POSTGRES_USER=helios            Creates database user helios
POSTGRES_PASSWORD=...           Sets the database password
POSTGRES_DB=helios              Creates the helios database
-p 5433:5432                    Exposes Postgres on local port 5433
-d postgres:16                  Runs Postgres 16 in the background
```

Port `5433` is used locally because port `5432` may already be occupied on your machine.

Check that PostgreSQL is running:

```bash
docker ps
```

Check that PostgreSQL is ready:

```bash
docker exec helios-postgres pg_isready -U helios -d helios
```

Expected result:

```text
/var/run/postgresql:5432 - accepting connections
```

If the container already exists but is stopped, start it again:

```bash
docker start helios-postgres
```

To stop it:

```bash
docker stop helios-postgres
```

## 4. Install Backend Dependencies

Go to the backend folder:

```bash
cd /Users/radhakrishnareddyykavuloori/css/helios/backend
```

Install packages:

```bash
npm install
```

This installs:

```text
express    Backend web server
pg         PostgreSQL database client
dotenv     Loads .env environment variables
cors       Handles browser request permissions
```

## 5. Create Backend Environment File

Inside `helios/backend`, create a file named `.env`.

You can copy the example:

```bash
cp .env.example .env
```

For local Docker PostgreSQL, the `.env` file should contain:

```text
PORT=4000
DATABASE_URL=postgresql://helios:helios_password@localhost:5433/helios
DATABASE_SSL=false
FRONTEND_ORIGINS=http://localhost:4000
ADMIN_TOKEN=helios-local-admin
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
MAIL_FROM=
LEAD_NOTIFY_TO=
SESSION_SECRET=change-this-local-session-secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-this-admin-password
ADMIN_NAME=Helios Admin
```

Explanation:

```text
PORT=4000
The app runs at http://localhost:4000.

DATABASE_URL=...
Connection string for PostgreSQL.

DATABASE_SSL=false
Local Docker Postgres does not require SSL.

FRONTEND_ORIGINS=http://localhost:4000
Allows browser requests from the local website.

ADMIN_TOKEN=helios-local-admin
Legacy token value. The admin portal now uses email/password login instead.

SESSION_SECRET=...
Secret used to sign admin login sessions.

ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME
Used to create the first approved admin user in the database.

SMTP_*, MAIL_FROM and LEAD_NOTIFY_TO
Optional email notification settings. If these are blank, leads are still saved in PostgreSQL but no email is sent.
```

## 6. Start the App Locally

From the backend folder:

```bash
npm run dev
```

Expected output:

```text
Helios app running on http://localhost:4000
```

Open the website:

```text
http://localhost:4000
```

Important: The backend serves both:

```text
Frontend website: http://localhost:4000
Backend API:      http://localhost:4000/api/...
```

## 7. Test the Backend Health Endpoint

In a new terminal:

```bash
curl http://localhost:4000/api/health
```

Expected result:

```json
{"ok":true}
```

This confirms the backend is running.

## 7.1. View Leads in the Admin Portal

Open:

```text
http://localhost:4000/admin.html
```

Log in with the approved admin account from `backend/.env`:

```text
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-this-admin-password
```

Click `Load leads`.

The portal logs in through:

```text
POST /api/admin/login
```

Then it loads leads through:

```text
GET /api/admin/leads
```

The backend stores approved users in:

```text
admin_users
```

Passwords are stored as hashes, not plain text.

## 8. Test Form Submission Manually

You can test without using the browser:

```bash
curl -X POST http://localhost:4000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","portfolio":"Retail portfolio","message":"Manual API test"}'
```

Expected result:

```json
{
  "ok": true,
  "lead": {
    "id": "1",
    "created_at": "..."
  }
}
```

You can also test from the website:

1. Open `http://localhost:4000`.
2. Scroll to the contact form.
3. Fill out the form.
4. Click `Request demo`.
5. You should see a success message.

## 9. Check Saved Leads in PostgreSQL

Run this command:

```bash
docker exec helios-postgres psql -U helios -d helios -c "SELECT id, name, email, portfolio, message, created_at FROM leads ORDER BY id DESC;"
```

Example result:

```text
 id |        name        |         email          |      portfolio      |            message             |          created_at
----+--------------------+------------------------+---------------------+--------------------------------+-------------------------------
  2 | radhakrishna reddy | kavuloori@gmail.com    | Retail portfolio    |                                | 2026-06-03 19:33:54.324312+00
  1 | Local Test         | local.test@example.com | Office / commercial | Testing local form submission. | 2026-06-03 19:32:20.608404+00
```

To open the database shell:

```bash
docker exec -it helios-postgres psql -U helios -d helios
```

Then run SQL:

```sql
SELECT * FROM leads ORDER BY id DESC;
```

Exit:

```sql
\q
```

## 10. Database Table

The backend automatically creates the `leads` table when it starts.

The table structure is:

```sql
CREATE TABLE IF NOT EXISTS leads (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  portfolio TEXT NOT NULL,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

This schema is also saved in:

```text
backend/schema.sql
```

## 11. Common Issues

### Docker says container already exists

Start the existing container:

```bash
docker start helios-postgres
```

Or remove it and recreate it:

```bash
docker rm helios-postgres
```

Then run the `docker run` command again.

### Port 5432 is already in use

Use port `5433`, as shown in this guide:

```text
-p 5433:5432
```

And make sure `.env` uses:

```text
DATABASE_URL=postgresql://helios:helios_password@localhost:5433/helios
```

### Backend cannot connect to database

Check that Docker Postgres is running:

```bash
docker ps
```

Check readiness:

```bash
docker exec helios-postgres pg_isready -U helios -d helios
```

Check the `.env` file:

```text
DATABASE_URL=postgresql://helios:helios_password@localhost:5433/helios
DATABASE_SSL=false
```

### `npm run dev` fails

Install dependencies:

```bash
npm install
```

Then try again:

```bash
npm run dev
```

## 12. Production Hosting Overview

For production, use:

```text
App hosting: Render
Database: Render PostgreSQL, Supabase, or Neon
Backend: Express
Frontend: Served by Express from frontend/index.html
```

Production flow:

```text
Customer opens website
Customer submits contact form
Browser sends POST /api/leads
Express validates data
Express saves lead to PostgreSQL
Success message appears on website
```

## 13. Manual Render Deployment

You can deploy manually without using `render.yaml`.

1. Push the `helios` project to GitHub.
2. Create a PostgreSQL database in Render.
3. Copy the database internal connection string.
4. Create a new Render Web Service.
5. Select the GitHub repository.
6. Use these settings:

```text
Runtime: Node
Root Directory: helios
Build Command: cd backend && npm install
Start Command: cd backend && npm start
```

7. Add environment variables:

```text
DATABASE_URL=<your Render PostgreSQL connection string>
DATABASE_SSL=true
FRONTEND_ORIGINS=https://your-render-service-url.onrender.com
NODE_VERSION=20
```

8. Deploy.
9. Test:

```text
https://your-render-service-url.onrender.com/api/health
```

10. Submit the contact form.
11. Check the Render PostgreSQL database for the saved lead.

## 14. Render Blueprint Deployment

The project also includes:

```text
render.yaml
```

This file lets Render create the web service and database automatically.

Use this option if you want a repeatable infrastructure setup from code.

## 15. Current Local Test Status

Local testing has already been completed once with:

```text
Frontend/backend: http://localhost:4000
PostgreSQL Docker container: helios-postgres
Database: helios
User: helios
Port: 5433
```

Confirmed:

```text
GET /api/health works
POST /api/leads works
Lead records are saved in PostgreSQL
```
