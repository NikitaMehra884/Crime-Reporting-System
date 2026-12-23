const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcryptjs');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-unit-tests-only';
process.env.SQLITE_DB_PATH = ':memory:';

const app = require('../index');
const db = require('../db');
const { extractErrorDetails } = require('../utils/errors');
const { buildComplaintEmailTemplate, sendComplaintNotification } = require('../utils/email');

function startTestServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('SQLite End-to-End Integration, Auth, Complaints, Email & Security Tests', async (t) => {
  await db.ensureSchema();
  const { server, baseUrl } = await startTestServer();

  t.after(async () => {
    server.close();
    await db.closeDb();
  });

  let citizenToken = null;
  let citizenUserId = null;
  let policeToken = null;
  let createdComplaintId = null;
  let createdReferenceId = null;

  await t.test('extractErrorDetails extracts AggregateError sub-errors cleanly', () => {
    const sub = new Error('SQLITE_CANTOPEN: unable to open database file');
    sub.code = 'SQLITE_CANTOPEN';
    const agg = new AggregateError([sub], '');
    const details = extractErrorDetails(agg);
    assert.equal(details.code, 'SQLITE_CANTOPEN');
    assert.match(details.message, /SQLITE_CANTOPEN/);
  });

  await t.test('GET /api/health confirms live SQLite connection', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'connected');
    assert.equal(body.dialect, 'sqlite');
  });

  await t.test('POST /api/register creates citizen in SQLite, hashes password, and forces role=citizen', async () => {
    const res = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Aarav Sharma',
        email: 'aarav@example.com',
        username: 'aarav_citizen',
        password: 'Password123',
        role: 'admin',
      }),
    });

    assert.equal(res.status, 201);
    const body = await res.json();
    assert.ok(body.user_id >= 1);
    citizenUserId = body.user_id;

    const stored = await db.get('SELECT * FROM Users WHERE user_id = ?', [citizenUserId]);
    assert.equal(stored.role, 'citizen');
    assert.notEqual(stored.password, 'Password123');
    assert.ok(await bcrypt.compare('Password123', stored.password));
  });

  await t.test('POST /api/register rejects duplicate username and duplicate email', async () => {
    const dupUser = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Another User',
        email: 'other@example.com',
        username: 'aarav_citizen',
        password: 'Password123',
      }),
    });
    assert.equal(dupUser.status, 409);

    const dupEmail = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Another User',
        email: 'aarav@example.com',
        username: 'brand_new_user',
        password: 'Password123',
      }),
    });
    assert.equal(dupEmail.status, 409);
  });

  await t.test('POST /api/login authenticates registered citizen and rejects wrong password', async () => {
    const okRes = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'aarav_citizen', password: 'Password123' }),
    });
    assert.equal(okRes.status, 200);
    const okBody = await okRes.json();
    assert.ok(okBody.token);
    assert.equal(okBody.user.role, 'citizen');
    assert.equal(okBody.user.password, undefined);
    citizenToken = okBody.token;

    const badRes = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'aarav_citizen', password: 'WrongPassword1' }),
    });
    assert.equal(badRes.status, 401);
  });

  await t.test('POST /api/complaints rejects missing, partial, or invalid GPS coordinates', async () => {
    const basePayload = {
      title: 'Missing GPS test report',
      category: 'Public Nuisance',
      description: 'Testing mandatory GPS validation on the backend.',
      location: 'Central Park Gate 2',
    };

    const missingRes = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${citizenToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(basePayload),
    });
    assert.equal(missingRes.status, 400);

    const partialRes = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${citizenToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...basePayload, latitude: 30.3165 }),
    });
    assert.equal(partialRes.status, 400);

    const outOfRangeRes = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${citizenToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...basePayload, latitude: 120, longitude: 78.0322 }),
    });
    assert.equal(outOfRangeRes.status, 400);

    const nonNumericRes = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${citizenToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...basePayload, latitude: 'invalid', longitude: 'coords' }),
    });
    assert.equal(nonNumericRes.status, 400);
  });

  await t.test('POST /api/complaints saves complaint + history in SQLite and accepts 0,0 coordinates', async () => {
    const res = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${citizenToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Streetlight outage near park',
        category: 'Public Nuisance',
        description: 'Multiple streetlights have been out for three days near the entrance.',
        location: 'Central Park Gate 2',
        city: 'Dehradun',
        state: 'Uttarakhand',
        latitude: 0,
        longitude: 0,
      }),
    });

    assert.equal(res.status, 201);
    const body = await res.json();
    assert.ok(body.complaint_id >= 1);
    assert.ok(body.reference_id.startsWith('CRS-'));
    assert.equal(body.notification.status, 'skipped');
    createdComplaintId = body.complaint_id;
    createdReferenceId = body.reference_id;

    const myRes = await fetch(`${baseUrl}/api/complaints/my`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(myRes.status, 200);
    const myList = await myRes.json();
    assert.equal(myList.length, 1);
    assert.equal(myList[0].reference_id, createdReferenceId);
    assert.equal(myList[0].latitude, 0);
    assert.equal(myList[0].longitude, 0);
  });

  await t.test('Security: citizen cannot access police endpoints or other citizens complaints (IDOR)', async () => {
    const unauth = await fetch(`${baseUrl}/api/complaints`);
    assert.equal(unauth.status, 401);

    const allRes = await fetch(`${baseUrl}/api/complaints`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(allRes.status, 403);

    const idorRes = await fetch(`${baseUrl}/api/complaints/citizen/${citizenUserId + 99}`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(idorRes.status, 403);

    const statusRes = await fetch(`${baseUrl}/api/complaints/status/${createdComplaintId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${citizenToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Resolved' }),
    });
    assert.equal(statusRes.status, 403);
  });

  await t.test('Police officer can view complaints, update status, and audit trail is recorded in SQLite', async () => {
    const policeHash = await bcrypt.hash('OfficerPass123', 10);
    await db.run(
      'INSERT INTO Users (username, password, email, full_name, role) VALUES (?, ?, ?, ?, ?)',
      ['officer_one', policeHash, 'officer@example.com', 'Inspector Verma', 'police']
    );

    const loginRes = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'officer_one', password: 'OfficerPass123' }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    policeToken = loginBody.token;

    const listRes = await fetch(`${baseUrl}/api/complaints`, {
      headers: { Authorization: `Bearer ${policeToken}` },
    });
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.total, 1);
    assert.equal(listBody.stats.pending, 1);

    const updateRes = await fetch(`${baseUrl}/api/complaints/status/${createdComplaintId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${policeToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'In Progress',
        remarks: 'Patrol unit dispatched to inspect the area.',
        assigned_to: 'Inspector Verma',
      }),
    });
    assert.equal(updateRes.status, 200);

    const detailRes = await fetch(`${baseUrl}/api/complaints/${createdComplaintId}`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(detailRes.status, 200);
    const detailBody = await detailRes.json();
    assert.equal(detailBody.complaint.status, 'In Progress');
    assert.equal(detailBody.history.length, 2);
  });

  await t.test('Email template & delivery handler formats subject/HTML and handles provider acceptance/failure', async () => {
    const tpl = buildComplaintEmailTemplate({
      referenceId: createdReferenceId,
      complaintId: createdComplaintId,
      title: 'Online Phishing Attempt',
      category: 'Cyber Crime',
      location: 'Sector 4 Market',
      city: 'Dehradun',
      citizenName: 'Aarav Sharma',
      description: 'Received fraudulent SMS link.',
      hasEvidence: true,
      evidenceName: 'screenshot.png',
      status: 'Pending',
    });

    assert.equal(tpl.subject, `New Crime Complaint Registered | CRS - ${createdReferenceId}`);
    assert.match(tpl.html, new RegExp(createdReferenceId));
    assert.match(tpl.text, new RegExp(createdReferenceId));

    const accepted = await sendComplaintNotification(
      {
        referenceId: createdReferenceId,
        complaintId: createdComplaintId,
        title: 'Test',
        description: 'Test description here',
        location: 'Main Road',
      },
      {
        emailFrom: 'alerts@example.com',
        recipients: ['police@example.com'],
        sendFn: async () => [{ statusCode: 202 }],
      }
    );
    assert.equal(accepted.sent, true);
    assert.equal(accepted.status, 'sent');

    const failed = await sendComplaintNotification(
      {
        referenceId: createdReferenceId,
        complaintId: createdComplaintId,
        title: 'Test',
        description: 'Test description here',
        location: 'Main Road',
      },
      {
        emailFrom: 'alerts@example.com',
        recipients: ['police@example.com'],
        sendFn: async () => {
          const err = new Error('Forbidden');
          err.code = 403;
          throw err;
        },
      }
    );
    assert.equal(failed.sent, false);
    assert.equal(failed.status, 'failed');
  });
});
