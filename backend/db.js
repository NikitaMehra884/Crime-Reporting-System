const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { extractErrorDetails } = require('./utils/errors');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

function resolveDbPath() {
  const configured = process.env.SQLITE_DB_PATH;
  if (configured === ':memory:') {
    return ':memory:';
  }
  const targetPath = configured
    ? path.resolve(__dirname, configured)
    : path.resolve(__dirname, 'database', 'crs.db');

  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return targetPath;
}

const dbPath = resolveDbPath();
let dbInstance = null;

const dbStatus = {
  connected: false,
  dialect: 'sqlite',
  path: dbPath,
  lastError: null,
};

function getConnection() {
  if (dbInstance) {
    return Promise.resolve(dbInstance);
  }

  return new Promise((resolve, reject) => {
    const conn = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        const details = extractErrorDetails(err);
        dbStatus.connected = false;
        dbStatus.lastError = details;
        return reject(err);
      }

      conn.serialize(() => {
        conn.run('PRAGMA foreign_keys = ON');
        if (dbPath !== ':memory:') {
          conn.run('PRAGMA journal_mode = WAL');
        }
      });

      dbInstance = conn;
      dbStatus.connected = true;
      dbStatus.lastError = null;
      return resolve(conn);
    });
  });
}

async function all(sql, params = []) {
  const conn = await getConnection();
  return new Promise((resolve, reject) => {
    conn.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      return resolve(rows || []);
    });
  });
}

async function get(sql, params = []) {
  const conn = await getConnection();
  return new Promise((resolve, reject) => {
    conn.get(sql, params, (err, row) => {
      if (err) return reject(err);
      return resolve(row);
    });
  });
}

async function run(sql, params = []) {
  const conn = await getConnection();
  return new Promise((resolve, reject) => {
    conn.run(sql, params, function onRun(err) {
      if (err) return reject(err);
      return resolve({
        lastID: this.lastID,
        changes: this.changes,
      });
    });
  });
}

async function exec(sql) {
  const conn = await getConnection();
  return new Promise((resolve, reject) => {
    conn.exec(sql, (err) => {
      if (err) return reject(err);
      return resolve();
    });
  });
}

async function addColumnIfMissing(tableName, columnName, columnDefinition) {
  const columns = await all(`PRAGMA table_info(${tableName})`);
  const exists = columns.some((col) => col.name === columnName);
  if (!exists) {
    await run(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition}`);
  }
}

async function ensureSchema() {
  try {
    await get('SELECT 1 AS ok');

    await exec(`
      CREATE TABLE IF NOT EXISTS Users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'citizen' CHECK(role IN ('citizen', 'police', 'admin')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS Complaints (
        complaint_id INTEGER PRIMARY KEY AUTOINCREMENT,
        reference_id TEXT UNIQUE,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        category TEXT DEFAULT 'General',
        description TEXT NOT NULL,
        incident_date DATETIME NULL,
        location TEXT NOT NULL,
        city TEXT NULL,
        state TEXT NULL,
        latitude REAL NULL,
        longitude REAL NULL,
        evidence_url TEXT NULL,
        evidence_name TEXT NULL,
        evidence_public_id TEXT NULL,
        status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'In Progress', 'Resolved', 'Rejected')),
        remarks TEXT NULL,
        assigned_to TEXT NULL,
        email_notification_status TEXT DEFAULT 'pending',
        email_notification_error TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS ComplaintHistory (
        history_id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id INTEGER NOT NULL,
        changed_by INTEGER NULL,
        old_status TEXT NULL,
        new_status TEXT NOT NULL,
        remarks TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (complaint_id) REFERENCES Complaints(complaint_id) ON DELETE CASCADE
      );
    `);

    await addColumnIfMissing('Users', 'created_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP');
    await addColumnIfMissing('Complaints', 'reference_id', 'TEXT');
    await addColumnIfMissing('Complaints', 'category', "TEXT DEFAULT 'General'");
    await addColumnIfMissing('Complaints', 'incident_date', 'DATETIME NULL');
    await addColumnIfMissing('Complaints', 'city', 'TEXT NULL');
    await addColumnIfMissing('Complaints', 'state', 'TEXT NULL');
    await addColumnIfMissing('Complaints', 'evidence_name', 'TEXT NULL');
    await addColumnIfMissing('Complaints', 'evidence_public_id', 'TEXT NULL');
    await addColumnIfMissing('Complaints', 'remarks', 'TEXT NULL');
    await addColumnIfMissing('Complaints', 'assigned_to', 'TEXT NULL');
    await addColumnIfMissing('Complaints', 'email_notification_status', "TEXT DEFAULT 'pending'");
    await addColumnIfMissing('Complaints', 'email_notification_error', 'TEXT NULL');
    await addColumnIfMissing('Complaints', 'updated_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP');

    await exec(`
      CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON Complaints(user_id);
      CREATE INDEX IF NOT EXISTS idx_complaints_status ON Complaints(status);
      CREATE INDEX IF NOT EXISTS idx_complaints_reference_id ON Complaints(reference_id);
      CREATE INDEX IF NOT EXISTS idx_history_complaint_id ON ComplaintHistory(complaint_id);
    `);

    await run(`
      UPDATE Complaints
      SET reference_id = printf('CRS-%06d', complaint_id)
      WHERE reference_id IS NULL
    `);

    dbStatus.connected = true;
    dbStatus.lastError = null;
    return { ok: true };
  } catch (err) {
    const details = extractErrorDetails(err);
    dbStatus.connected = false;
    dbStatus.lastError = details;
    throw err;
  }
}

async function closeDb() {
  if (!dbInstance) return;
  const conn = dbInstance;
  dbInstance = null;
  await new Promise((resolve, reject) => {
    conn.close((err) => {
      if (err) return reject(err);
      return resolve();
    });
  });
}

module.exports = {
  all,
  get,
  run,
  exec,
  ensureSchema,
  closeDb,
  dbStatus,
};
