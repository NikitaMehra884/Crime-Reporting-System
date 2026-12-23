const crypto = require('crypto');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const db = require('../db');

function generateStrongPassword() {
  const raw = crypto.randomBytes(12).toString('base64url');
  return `Crs!${raw}9a`;
}

function isValidPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128 &&
    /^(?=.*[A-Za-z])(?=.*\d).+$/.test(password)
  );
}

async function seedAccount({ username, email, fullName, role, configuredPassword }) {
  const existing = await db.get(
    'SELECT user_id, username, email, role FROM Users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1',
    [username, email]
  );

  if (existing) {
    console.log(
      `Skipped ${role} account: user already exists (username="${existing.username}", email="${existing.email}", role="${existing.role}").`
    );
    return { created: false, user: existing };
  }

  const password = configuredPassword || generateStrongPassword();
  const isGenerated = !configuredPassword;

  if (!isValidPassword(password)) {
    throw new Error(
      `Password for ${role} account ("${username}") must be 8-128 characters and include at least one letter and one number.`
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await db.run(
    'INSERT INTO Users (username, password, email, full_name, role) VALUES (?, ?, ?, ?, ?)',
    [username, passwordHash, email, fullName, role]
  );

  return {
    created: true,
    user: {
      user_id: result.lastID,
      username,
      email,
      full_name: fullName,
      role,
    },
    initialPassword: password,
    isGenerated,
  };
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to run dev seed script when NODE_ENV=production.');
    process.exit(1);
  }

  await db.ensureSchema();
  console.log(`Database file: ${db.dbStatus.path}`);

  const accounts = [
    {
      username: process.env.DEV_ADMIN_USERNAME || 'dev_admin',
      email: process.env.DEV_ADMIN_EMAIL || 'nikitamehra767@gmail.com',
      fullName: process.env.DEV_ADMIN_FULL_NAME || 'Dev Portal Admin',
      role: 'admin',
      configuredPassword: process.env.DEV_ADMIN_PASSWORD || '',
    },
    {
      username: process.env.DEV_POLICE_USERNAME || 'dev_police',
      email: process.env.DEV_POLICE_EMAIL || 'police.dev@civicshield.local',
      fullName: process.env.DEV_POLICE_FULL_NAME || 'Dev Police Officer',
      role: 'police',
      configuredPassword: process.env.DEV_POLICE_PASSWORD || '',
    },
  ];

  console.log('Running development-only staff account seed...');

  for (const account of accounts) {
    const outcome = await seedAccount(account);
    if (outcome.created) {
      console.log(`Created ${outcome.user.role} account:`);
      console.log(`  Username: ${outcome.user.username}`);
      console.log(`  Email:    ${outcome.user.email}`);
      console.log(`  Role:     ${outcome.user.role}`);
      if (outcome.isGenerated) {
        console.log(`  Initial Password (generated once, change after login): ${outcome.initialPassword}`);
      } else {
        console.log('  Initial Password: (set from environment variable)');
      }
    }
  }

  await db.closeDb();
}

main().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await db.closeDb().catch(() => {});
  process.exit(1);
});
