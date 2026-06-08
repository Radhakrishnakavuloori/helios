import bcrypt from 'bcryptjs';
import connectPgSimple from 'connect-pg-simple';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import session from 'express-session';
import nodemailer from 'nodemailer';
import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendBuildPath = path.resolve(__dirname, '../frontend/dist');
const frontendSourcePath = path.resolve(__dirname, '../frontend');
const frontendPath = fs.existsSync(frontendBuildPath) ? frontendBuildPath : frontendSourcePath;
const app = express();
const port = process.env.PORT || 4000;
const frontendOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:8080')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false
});
const PgSessionStore = connectPgSimple(session);
const mailTransporter = process.env.SMTP_HOST ? nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: process.env.SMTP_USER && process.env.SMTP_PASS ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  } : undefined
}) : null;

app.set('trust proxy', 1);
app.use(cors({
  origin(origin, callback) {
    if (!origin || frontendOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed by CORS.'));
  }
}));
app.use(express.json({ limit: '20kb' }));
app.use(session({
  store: new PgSessionStore({
    pool,
    tableName: 'admin_sessions',
    createTableIfMissing: true
  }),
  name: 'helios_admin_session',
  secret: process.env.SESSION_SECRET || 'change-this-local-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 8
  }
}));
app.get('/admin.html', (req, res) => {
  res.redirect(301, '/admin');
});

app.use(express.static(frontendPath));

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS leads (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      portfolio TEXT NOT NULL,
      message TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id BIGSERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await seedInitialAdmin();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function requireAdmin(req, res, next) {
  if (!req.session.adminUser) {
    return res.status(401).json({ error: 'Please log in to continue.' });
  }

  return next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.adminUser) {
      return res.status(401).json({ error: 'Please log in to continue.' });
    }

    if (req.session.adminUser.role !== role) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }

    return next();
  };
}

async function seedInitialAdmin() {
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || '');
  const name = String(process.env.ADMIN_NAME || 'Helios Admin').trim();

  if (!email || !password) {
    return;
  }

  const existing = await pool.query('SELECT id FROM admin_users WHERE email = $1', [email]);

  if (existing.rowCount > 0) {
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO admin_users (email, password_hash, name)
     VALUES ($1, $2, $3)`,
    [email, passwordHash, name]
  );
  console.log(`Created initial admin user: ${email}`);
}

async function sendLeadNotification(lead) {
  if (!mailTransporter || !process.env.LEAD_NOTIFY_TO || !process.env.MAIL_FROM) {
    return;
  }

  await mailTransporter.sendMail({
    from: process.env.MAIL_FROM,
    to: process.env.LEAD_NOTIFY_TO,
    subject: `New Helios lead: ${lead.name}`,
    text: [
      'A new customer submitted the Helios contact form.',
      '',
      `Name: ${lead.name}`,
      `Email: ${lead.email}`,
      `Portfolio: ${lead.portfolio}`,
      `Message: ${lead.message || '(No message provided)'}`,
      `Submitted: ${lead.created_at}`
    ].join('\n')
  });
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/api/admin/me', (req, res) => {
  res.json({ user: req.session.adminUser || null });
});

app.post('/api/admin/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const result = await pool.query(
      `SELECT id, email, password_hash, name, role, is_active
       FROM admin_users
       WHERE email = $1`,
      [email]
    );
    const user = result.rows[0];
    const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;

    if (!user || !user.is_active || !passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    req.session.adminUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    };

    return res.json({ ok: true, user: req.session.adminUser });
  } catch (error) {
    console.error('Failed admin login:', error);
    return res.status(500).json({ error: 'Unable to log in right now.' });
  }
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  req.session.destroy(error => {
    if (error) {
      return res.status(500).json({ error: 'Unable to log out right now.' });
    }

    res.clearCookie('helios_admin_session');
    return res.json({ ok: true });
  });
});

app.get('/api/admin/leads', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, portfolio, message, created_at
       FROM leads
       ORDER BY created_at DESC
       LIMIT 200`
    );

    return res.json({ leads: result.rows });
  } catch (error) {
    console.error('Failed to fetch leads:', error);
    return res.status(500).json({ error: 'Unable to fetch leads right now.' });
  }
});

app.delete('/api/admin/leads/:id', requireRole('admin'), async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Valid lead ID is required.' });
  }

  try {
    const result = await pool.query(
      `DELETE FROM leads
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Lead not found.' });
    }

    return res.json({ ok: true, id });
  } catch (error) {
    console.error('Failed to delete lead:', error);
    return res.status(500).json({ error: 'Unable to delete lead right now.' });
  }
});

app.get('/api/admin/users', requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, email, name, role, is_active, created_at
       FROM admin_users
       ORDER BY created_at DESC`
    );

    return res.json({ users: result.rows });
  } catch (error) {
    console.error('Failed to fetch admin users:', error);
    return res.status(500).json({ error: 'Unable to fetch employees right now.' });
  }
});

app.post('/api/admin/users', requireRole('admin'), async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const name = String(req.body.name || '').trim();
  const role = String(req.body.role || 'user').trim().toLowerCase();

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required.' });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ error: 'Role must be admin or user.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO admin_users (email, password_hash, name, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, name, role, is_active, created_at`,
      [email, passwordHash, name, role]
    );

    return res.status(201).json({ ok: true, user: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'An employee with this email already exists.' });
    }

    console.error('Failed to create admin user:', error);
    return res.status(500).json({ error: 'Unable to create employee right now.' });
  }
});

app.post('/api/admin/users/:id/reset-password', requireRole('admin'), async (req, res) => {
  const id = Number(req.params.id);
  const password = String(req.body.password || '');

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Valid employee ID is required.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `UPDATE admin_users
       SET password_hash = $1
       WHERE id = $2
       RETURNING id, email, name, role, is_active, created_at`,
      [passwordHash, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    return res.json({ ok: true, user: result.rows[0] });
  } catch (error) {
    console.error('Failed to reset employee password:', error);
    return res.status(500).json({ error: 'Unable to reset password right now.' });
  }
});

app.post('/api/leads', async (req, res) => {
  const { name, email, portfolio, message = '' } = req.body;
  const trimmedName = String(name || '').trim();
  const trimmedEmail = String(email || '').trim().toLowerCase();
  const trimmedPortfolio = String(portfolio || '').trim();
  const trimmedMessage = String(message || '').trim();

  if (!trimmedName || !trimmedEmail || !trimmedPortfolio) {
    return res.status(400).json({ error: 'Name, email and portfolio are required.' });
  }

  if (!isValidEmail(trimmedEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO leads (name, email, portfolio, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, portfolio, message, created_at`,
      [trimmedName, trimmedEmail, trimmedPortfolio, trimmedMessage]
    );
    const lead = result.rows[0];

    sendLeadNotification(lead).catch(error => {
      console.error('Failed to send lead notification:', error);
    });

    return res.status(201).json({
      ok: true,
      lead: {
        id: lead.id,
        created_at: lead.created_at
      }
    });
  } catch (error) {
    console.error('Failed to save lead:', error);
    return res.status(500).json({ error: 'Unable to save lead right now.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

initDatabase().then(() => {
  app.listen(port, () => {
    console.log(`Helios app running on http://localhost:${port}`);
  });
}).catch(error => {
  console.error('Failed to initialize database:', error);
  process.exit(1);
});
