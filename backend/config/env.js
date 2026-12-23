const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const DEFAULT_ORIGINS = [
  'https://crime-reporting-system-ru26.vercel.app',
  'https://crime-reporting-system-five.vercel.app',
  'http://localhost:3000',
];

function parseList(raw) {
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseAllowedOrigins() {
  const envOrigins = [
    process.env.FRONTEND_URL,
    ...parseList(process.env.CORS_ORIGINS),
  ]
    .map((origin) => (origin ? origin.trim().replace(/\/+$/, '') : ''))
    .filter(Boolean);

  return Array.from(new Set([...DEFAULT_ORIGINS, ...envOrigins]));
}

const isProduction = process.env.NODE_ENV === 'production';

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  if (isProduction) {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  jwtSecret = 'dev-only-insecure-secret-change-in-env';
  console.warn('WARNING: JWT_SECRET is not set. Using development fallback secret.');
}

const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');

const policeNotificationEmails = parseList(process.env.POLICE_NOTIFICATION_EMAIL);
const adminNotificationEmails = parseList(process.env.ADMIN_NOTIFICATION_EMAIL);
const effectiveAdminEmails =
  adminNotificationEmails.length > 0 || policeNotificationEmails.length > 0 || isProduction
    ? adminNotificationEmails
    : ['nikitamehra767@gmail.com'];

module.exports = {
  port: Number(process.env.PORT) || 5000,
  isProduction,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  frontendUrl,
  allowedOrigins: parseAllowedOrigins(),
  emailFrom: process.env.EMAIL_FROM || process.env.SENDER_EMAIL || '',
  sendgridApiKey: process.env.SENDGRID_API_KEY || '',
  policeNotificationEmails,
  adminNotificationEmails: effectiveAdminEmails,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
};
