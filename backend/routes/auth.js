const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const config = require('../config/env');
const { authenticate, authorize } = require('../middleware/auth');
const { logBackendError, mapDatabaseErrorToHttp } = require('../utils/errors');

const router = express.Router();

function formatValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
    return true;
  }
  return false;
}

function isBcryptHash(value) {
  return typeof value === 'string' && /^\$2[aby]\$\d{2}\$/.test(value);
}

function signToken(user) {
  return jwt.sign(
    {
      user_id: user.user_id,
      username: user.username,
      role: user.role,
      full_name: user.full_name,
      email: user.email,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

function sanitizeUser(user) {
  return {
    user_id: user.user_id,
    username: user.username,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    created_at: user.created_at,
  };
}

// Public Citizen Registration (role is ALWAYS forced to 'citizen')
router.post(
  '/register',
  [
    body('full_name')
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Full name must be between 2 and 120 characters.'),
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address.'),
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .matches(/^[a-zA-Z0-9_.-]+$/)
      .withMessage('Username must be 3-50 characters and contain only letters, numbers, underscores, dots, or hyphens.'),
    body('password')
      .isLength({ min: 8, max: 128 })
      .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
      .withMessage('Password must be at least 8 characters and include at least one letter and one number.'),
  ],
  async (req, res) => {
    if (formatValidationErrors(req, res)) return;

    const { full_name, email, username, password } = req.body;

    try {
      const existing = await db.get(
        'SELECT user_id, username, email FROM Users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1',
        [username, email]
      );

      if (existing) {
        if (existing.username && existing.username.toLowerCase() === username.toLowerCase()) {
          return res.status(409).json({ message: 'This username is already taken. Please choose another.' });
        }
        return res.status(409).json({ message: 'An account with this email address already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const assignedRole = 'citizen';

      const result = await db.run(
        'INSERT INTO Users (username, password, email, full_name, role) VALUES (?, ?, ?, ?, ?)',
        [username, passwordHash, email, full_name, assignedRole]
      );

      return res.status(201).json({
        message: 'Account created successfully. Please sign in.',
        user_id: result.lastID,
      });
    } catch (err) {
      logBackendError('POST /api/register', err, { username, email });
      const mapped = mapDatabaseErrorToHttp(err, 'Unable to complete registration right now.');
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }
);

// Login (supports username or email; upgrades legacy plaintext passwords transparently)
router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('Username or email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  async (req, res) => {
    if (formatValidationErrors(req, res)) return;

    const { username, password } = req.body;

    try {
      const user = await db.get(
        'SELECT user_id, username, password, email, full_name, role, created_at FROM Users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1',
        [username, username]
      );

      if (!user) {
        return res.status(401).json({ message: 'Invalid username or password.' });
      }

      let passwordValid = false;

      if (isBcryptHash(user.password)) {
        passwordValid = await bcrypt.compare(password, user.password);
      } else {
        passwordValid = password === user.password;
        if (passwordValid) {
          const upgradedHash = await bcrypt.hash(password, 12);
          await db.run('UPDATE Users SET password = ? WHERE user_id = ?', [upgradedHash, user.user_id]);
        }
      }

      if (!passwordValid) {
        return res.status(401).json({ message: 'Invalid username or password.' });
      }

      const token = signToken(user);
      return res.status(200).json({
        message: 'Login successful.',
        token,
        user: sanitizeUser(user),
      });
    } catch (err) {
      logBackendError('POST /api/login', err, { username });
      const mapped = mapDatabaseErrorToHttp(err, 'Authentication service unavailable.');
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }
);

// Current Authenticated User Profile
router.get('/auth/me', authenticate, async (req, res) => {
  try {
    const user = await db.get(
      'SELECT user_id, username, email, full_name, role, created_at FROM Users WHERE user_id = ? LIMIT 1',
      [req.user.user_id]
    );
    if (!user) {
      return res.status(404).json({ message: 'User account not found.' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    logBackendError('GET /api/auth/me', err, { user_id: req.user.user_id });
    const mapped = mapDatabaseErrorToHttp(err, 'Unable to fetch user profile.');
    return res.status(mapped.status).json({ message: mapped.message });
  }
});

// Admin-only Privileged User Creation (for police / admin accounts)
router.post(
  '/admin/users',
  authenticate,
  authorize('admin'),
  [
    body('full_name').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required.'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .matches(/^[a-zA-Z0-9_.-]+$/)
      .withMessage('Invalid username format.'),
    body('password')
      .isLength({ min: 8, max: 128 })
      .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
      .withMessage('Password must be at least 8 characters with a letter and a number.'),
    body('role').isIn(['citizen', 'police', 'admin']).withMessage('Role must be citizen, police, or admin.'),
  ],
  async (req, res) => {
    if (formatValidationErrors(req, res)) return;

    const { full_name, email, username, password, role } = req.body;

    try {
      const existing = await db.get(
        'SELECT user_id FROM Users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1',
        [username, email]
      );
      if (existing) {
        return res.status(409).json({ message: 'Username or email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const result = await db.run(
        'INSERT INTO Users (username, password, email, full_name, role) VALUES (?, ?, ?, ?, ?)',
        [username, passwordHash, email, full_name, role]
      );

      return res.status(201).json({
        message: 'User created successfully.',
        user: { user_id: result.lastID, username, email, full_name, role },
      });
    } catch (err) {
      logBackendError('POST /api/admin/users', err, { username, role });
      const mapped = mapDatabaseErrorToHttp(err, 'Unable to create user.');
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }
);

module.exports = router;
