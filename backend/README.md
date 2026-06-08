# Helios Backend

Express API for the Helios website.

## Endpoints

```text
GET /api/health
POST /api/leads
```

## Environment Variables

```text
PORT=4000
DATABASE_URL=postgresql://...
DATABASE_SSL=false
FRONTEND_ORIGINS=http://localhost:4000
```

Use `DATABASE_SSL=true` for hosted PostgreSQL providers that require SSL.
