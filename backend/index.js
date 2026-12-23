const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const config = require('./config/env');
const db = require('./db');
const { logBackendError, extractErrorDetails } = require('./utils/errors');
const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');

const app = express();

// Trust reverse proxy (Render / Vercel / Nginx) for accurate rate limiting
app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configuration using approved origins
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (config.allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please wait 15 minutes and try again.' },
});

app.use('/api', apiLimiter);
app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);

// Health check endpoint (never reports healthy if SQLite is unreachable)
app.get('/api/health', async (req, res) => {
  try {
    await db.get('SELECT 1 AS ok');
    db.dbStatus.connected = true;
    db.dbStatus.lastError = null;
    return res.status(200).json({
      status: 'ok',
      database: 'connected',
      dialect: 'sqlite',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const details = extractErrorDetails(err);
    db.dbStatus.connected = false;
    db.dbStatus.lastError = details;
    return res.status(503).json({
      status: 'degraded',
      database: 'disconnected',
      dialect: 'sqlite',
      errorCode: details.code || 'DB_ERROR',
      timestamp: new Date().toISOString(),
    });
  }
});

// Application routes
app.use('/api', authRoutes);
app.use('/api', complaintRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err && err.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ message: 'CORS policy blocked this request.' });
  }
  logBackendError('UnhandledServerError', err, { path: req.originalUrl, method: req.method });
  return res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error.',
  });
});

async function startServer() {
  try {
    await db.ensureSchema();
    console.log(`✅ SQLite connected (${db.dbStatus.path}) and schema verified.`);
  } catch (err) {
    const details = extractErrorDetails(err);
    console.error(`❌ SQLite startup failed [${details.code || 'DB_ERROR'}]: ${details.message}`);
  }

  app.listen(config.port, () => {
    console.log(`CRS Backend running on port ${config.port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
