const express = require('express');
const crypto = require('crypto');
const { body, param, validationResult } = require('express-validator');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const { handleEvidenceUpload } = require('../middleware/upload');
const { sendComplaintNotification } = require('../utils/email');
const { logBackendError, mapDatabaseErrorToHttp } = require('../utils/errors');

const router = express.Router();

const VALID_STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
const VALID_CATEGORIES = [
  'Theft & Burglary',
  'Cyber Crime',
  'Harassment & Assault',
  'Fraud & Financial Crime',
  'Missing Person',
  'Traffic & Road Incident',
  'Public Nuisance',
  'Property Damage',
  'General',
  'Other',
];

function parseCoordinate(raw, min, max, label) {
  if (raw === undefined || raw === null || raw === '' || raw === 'null' || raw === 'undefined') {
    return { value: null };
  }
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) {
    return { error: `${label} must be a valid number between ${min} and ${max}.` };
  }
  return { value: Number(num.toFixed(7)) };
}

function generateReferenceId() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CRS-${year}-${suffix}`;
}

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

// Submit a new complaint (authenticated citizen)
router.post(
  '/complaints',
  authenticate,
  authorize('citizen'),
  handleEvidenceUpload,
  [
    body('title')
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage('Title must be between 3 and 200 characters.'),
    body('description')
      .trim()
      .isLength({ min: 10, max: 5000 })
      .withMessage('Description must be between 10 and 5000 characters.'),
    body('location')
      .trim()
      .isLength({ min: 3, max: 255 })
      .withMessage('Incident location/address must be between 3 and 255 characters.'),
    body('category')
      .optional({ values: 'falsy' })
      .isIn(VALID_CATEGORIES)
      .withMessage('Please select a valid crime category.'),
    body('city').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
    body('state').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
    body('incident_date')
      .optional({ values: 'falsy' })
      .isISO8601()
      .withMessage('Incident date must be a valid date/time.'),
  ],
  async (req, res) => {
    if (formatValidationErrors(req, res)) return;

    const latCheck = parseCoordinate(req.body.latitude, -90, 90, 'Latitude');
    if (latCheck.error) return res.status(400).json({ message: latCheck.error });

    const lonCheck = parseCoordinate(req.body.longitude, -180, 180, 'Longitude');
    if (lonCheck.error) return res.status(400).json({ message: lonCheck.error });

    if (latCheck.value === null || lonCheck.value === null) {
      return res.status(400).json({
        message: 'Precise GPS location (valid latitude and longitude) is required to submit a complaint.',
      });
    }

    const {
      title,
      description,
      location,
      category = 'General',
      city = null,
      state = null,
      incident_date = null,
    } = req.body;

    const evidenceUrl = req.file ? req.file.path : null;
    const evidenceName = req.file ? req.file.originalname : null;
    const evidencePublicId = req.file ? req.file.filename : null;
    const referenceId = generateReferenceId();
    const formattedIncidentDate = incident_date ? new Date(incident_date).toISOString() : null;
    const submittedAt = new Date().toISOString();

    let insertedComplaintId = null;

    try {
      const result = await db.run(
        `INSERT INTO Complaints
          (reference_id, user_id, title, category, description, incident_date, location, city, state, latitude, longitude, evidence_url, evidence_name, evidence_public_id, status, email_notification_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'pending')`,
        [
          referenceId,
          req.user.user_id,
          title,
          category || 'General',
          description,
          formattedIncidentDate,
          location,
          city || null,
          state || null,
          latCheck.value,
          lonCheck.value,
          evidenceUrl,
          evidenceName,
          evidencePublicId,
        ]
      );

      insertedComplaintId = result.lastID;

      await db.run(
        `INSERT INTO ComplaintHistory (complaint_id, changed_by, old_status, new_status, remarks)
         VALUES (?, ?, NULL, 'Pending', 'Complaint submitted by citizen.')`,
        [insertedComplaintId, req.user.user_id]
      );
    } catch (err) {
      logBackendError('POST /api/complaints', err, { user_id: req.user.user_id });
      const mapped = mapDatabaseErrorToHttp(err, 'Unable to save complaint. Please try again.');
      return res.status(mapped.status).json({ message: mapped.message });
    }

    // Trigger email notification ONLY after complaint is saved to SQLite
    const notificationResult = await sendComplaintNotification({
      referenceId,
      complaintId: insertedComplaintId,
      title,
      category: category || 'General',
      incidentDate: formattedIncidentDate,
      location,
      city,
      state,
      citizenName: req.user.full_name || req.user.username,
      description,
      submittedAt,
      evidenceName,
      hasEvidence: Boolean(evidenceUrl),
      status: 'Pending',
    });

    return res.status(201).json({
      message: 'Complaint filed successfully.',
      complaint_id: insertedComplaintId,
      reference_id: referenceId,
      notification: {
        status: notificationResult.status,
        sent: Boolean(notificationResult.sent),
      },
      complaint: {
        complaint_id: insertedComplaintId,
        reference_id: referenceId,
        title,
        category: category || 'General',
        location,
        status: 'Pending',
        created_at: submittedAt,
        evidence_url: evidenceUrl,
        evidence_name: evidenceName,
      },
    });
  }
);

// Citizen: fetch own complaints with optional search & status filter
router.get('/complaints/my', authenticate, async (req, res) => {
  const { search = '', status = '' } = req.query;
  const conditions = ['c.user_id = ?'];
  const params = [req.user.user_id];

  if (status && VALID_STATUSES.includes(status)) {
    conditions.push('c.status = ?');
    params.push(status);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      '(c.reference_id LIKE ? OR CAST(c.complaint_id AS TEXT) LIKE ? OR c.title LIKE ? OR c.location LIKE ? OR c.category LIKE ?)'
    );
    params.push(term, term, term, term, term);
  }

  try {
    const rows = await db.all(
      `SELECT c.complaint_id, c.reference_id, c.user_id, c.title, c.category, c.description,
              c.incident_date, c.location, c.city, c.state, c.latitude, c.longitude,
              c.evidence_url, c.evidence_name, c.status, c.remarks, c.assigned_to,
              c.created_at, c.updated_at
       FROM Complaints c
       WHERE ${conditions.join(' AND ')}
       ORDER BY c.created_at DESC`,
      params
    );
    return res.json(rows);
  } catch (err) {
    logBackendError('GET /api/complaints/my', err, { user_id: req.user.user_id });
    const mapped = mapDatabaseErrorToHttp(err, 'Unable to load your complaints.');
    return res.status(mapped.status).json({ message: mapped.message });
  }
});

// Backward-compatible citizen complaints route with strict IDOR protection
router.get(
  '/complaints/citizen/:userId',
  authenticate,
  [param('userId').isInt({ min: 1 }).withMessage('Invalid user ID.')],
  async (req, res) => {
    if (formatValidationErrors(req, res)) return;

    const requestedUserId = Number(req.params.userId);
    const isPrivileged = ['police', 'admin'].includes(req.user.role);

    if (!isPrivileged && req.user.user_id !== requestedUserId) {
      return res.status(403).json({ message: 'You are not authorized to view these complaints.' });
    }

    try {
      const rows = await db.all(
        `SELECT complaint_id, reference_id, user_id, title, category, description,
                incident_date, location, city, state, latitude, longitude,
                evidence_url, evidence_name, status, remarks, assigned_to,
                created_at, updated_at
         FROM Complaints
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [requestedUserId]
      );
      return res.json(rows);
    } catch (err) {
      logBackendError('GET /api/complaints/citizen/:userId', err, { requestedUserId });
      const mapped = mapDatabaseErrorToHttp(err, 'Unable to load complaints.');
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }
);

// Police/Admin: list all complaints with search, filters, pagination, and real analytics
router.get('/complaints', authenticate, authorize('police', 'admin'), async (req, res) => {
  const { search = '', status = '', category = '', from = '', to = '', page = '1', limit = '25' } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
  const offset = (pageNum - 1) * limitNum;

  const conditions = [];
  const params = [];

  if (status && VALID_STATUSES.includes(status)) {
    conditions.push('c.status = ?');
    params.push(status);
  }
  if (category && VALID_CATEGORIES.includes(category)) {
    conditions.push('c.category = ?');
    params.push(category);
  }
  if (from) {
    conditions.push('DATE(c.created_at) >= DATE(?)');
    params.push(from);
  }
  if (to) {
    conditions.push('DATE(c.created_at) <= DATE(?)');
    params.push(to);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      '(c.reference_id LIKE ? OR CAST(c.complaint_id AS TEXT) LIKE ? OR c.title LIKE ? OR c.location LIKE ? OR c.category LIKE ? OR u.full_name LIKE ?)'
    );
    params.push(term, term, term, term, term, term);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const complaints = await db.all(
      `SELECT c.complaint_id, c.reference_id, c.user_id, c.title, c.category, c.description,
              c.incident_date, c.location, c.city, c.state, c.latitude, c.longitude,
              c.evidence_url, c.evidence_name, c.status, c.remarks, c.assigned_to,
              c.email_notification_status, c.created_at, c.updated_at,
              u.full_name AS reporter_name, u.username AS reporter_username
       FROM Complaints c
       LEFT JOIN Users u ON c.user_id = u.user_id
       ${whereClause}
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    const countRow = await db.get(
      `SELECT COUNT(*) AS total
       FROM Complaints c
       LEFT JOIN Users u ON c.user_id = u.user_id
       ${whereClause}`,
      params
    );

    const summaryRow = await db.get(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgress,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolved,
        SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejected
      FROM Complaints
    `);

    const categoryRows = await db.all(`
      SELECT COALESCE(category, 'General') AS category, COUNT(*) AS count
      FROM Complaints
      GROUP BY COALESCE(category, 'General')
      ORDER BY count DESC
    `);

    return res.json({
      complaints,
      total: Number(countRow?.total) || 0,
      page: pageNum,
      limit: limitNum,
      stats: {
        total: Number(summaryRow?.total) || 0,
        pending: Number(summaryRow?.pending) || 0,
        inProgress: Number(summaryRow?.inProgress) || 0,
        resolved: Number(summaryRow?.resolved) || 0,
        rejected: Number(summaryRow?.rejected) || 0,
        byCategory: categoryRows,
      },
    });
  } catch (err) {
    logBackendError('GET /api/complaints', err, { user_id: req.user.user_id });
    const mapped = mapDatabaseErrorToHttp(err, 'Unable to fetch complaints.');
    return res.status(mapped.status).json({ message: mapped.message });
  }
});

// Authorized Complaint Detail + Audit Trail
router.get(
  '/complaints/:id',
  authenticate,
  [param('id').isInt({ min: 1 }).withMessage('Invalid complaint ID.')],
  async (req, res) => {
    if (formatValidationErrors(req, res)) return;

    const complaintId = Number(req.params.id);

    try {
      const complaint = await db.get(
        `SELECT c.complaint_id, c.reference_id, c.user_id, c.title, c.category, c.description,
                c.incident_date, c.location, c.city, c.state, c.latitude, c.longitude,
                c.evidence_url, c.evidence_name, c.status, c.remarks, c.assigned_to,
                c.email_notification_status, c.created_at, c.updated_at,
                u.full_name AS reporter_name, u.email AS reporter_email
         FROM Complaints c
         LEFT JOIN Users u ON c.user_id = u.user_id
         WHERE c.complaint_id = ?
         LIMIT 1`,
        [complaintId]
      );

      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found.' });
      }

      const isPrivileged = ['police', 'admin'].includes(req.user.role);

      if (!isPrivileged && complaint.user_id !== req.user.user_id) {
        return res.status(403).json({ message: 'You are not authorized to view this complaint.' });
      }

      const history = await db.all(
        `SELECT h.history_id, h.old_status, h.new_status, h.remarks, h.created_at,
                u.full_name AS changed_by_name, u.role AS changed_by_role
         FROM ComplaintHistory h
         LEFT JOIN Users u ON h.changed_by = u.user_id
         WHERE h.complaint_id = ?
         ORDER BY h.created_at ASC`,
        [complaintId]
      );

      return res.json({ complaint, history });
    } catch (err) {
      logBackendError('GET /api/complaints/:id', err, { complaintId });
      const mapped = mapDatabaseErrorToHttp(err, 'Unable to load complaint details.');
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }
);

// Authorized Evidence Access Check
router.get(
  '/complaints/:id/evidence',
  authenticate,
  [param('id').isInt({ min: 1 }).withMessage('Invalid complaint ID.')],
  async (req, res) => {
    if (formatValidationErrors(req, res)) return;

    try {
      const record = await db.get(
        'SELECT user_id, evidence_url, evidence_name FROM Complaints WHERE complaint_id = ? LIMIT 1',
        [Number(req.params.id)]
      );

      if (!record) {
        return res.status(404).json({ message: 'Complaint not found.' });
      }

      const isPrivileged = ['police', 'admin'].includes(req.user.role);
      if (!isPrivileged && record.user_id !== req.user.user_id) {
        return res.status(403).json({ message: 'Not authorized to access this evidence.' });
      }

      if (!record.evidence_url) {
        return res.status(404).json({ message: 'No evidence attached to this complaint.' });
      }

      return res.json({ url: record.evidence_url, name: record.evidence_name || 'Evidence File' });
    } catch (err) {
      logBackendError('GET /api/complaints/:id/evidence', err, { complaintId: req.params.id });
      const mapped = mapDatabaseErrorToHttp(err, 'Unable to retrieve evidence.');
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }
);

// Police/Admin: Update Complaint Status, Remarks & Assignment
router.put(
  '/complaints/status/:id',
  authenticate,
  authorize('police', 'admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid complaint ID.'),
    body('status').isIn(VALID_STATUSES).withMessage('Invalid complaint status.'),
    body('remarks').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }),
    body('assigned_to').optional({ values: 'falsy' }).trim().isLength({ max: 255 }),
  ],
  async (req, res) => {
    if (formatValidationErrors(req, res)) return;

    const complaintId = Number(req.params.id);
    const { status, remarks = null, assigned_to = null } = req.body;

    try {
      const prev = await db.get(
        'SELECT complaint_id, status, remarks, assigned_to FROM Complaints WHERE complaint_id = ? LIMIT 1',
        [complaintId]
      );

      if (!prev) {
        return res.status(404).json({ message: 'Complaint not found.' });
      }

      const nextRemarks = remarks !== null && remarks !== '' ? remarks : prev.remarks;
      const nextAssignedTo = assigned_to !== null && assigned_to !== '' ? assigned_to : prev.assigned_to;

      await db.run(
        'UPDATE Complaints SET status = ?, remarks = ?, assigned_to = ?, updated_at = CURRENT_TIMESTAMP WHERE complaint_id = ?',
        [status, nextRemarks, nextAssignedTo, complaintId]
      );

      await db.run(
        `INSERT INTO ComplaintHistory (complaint_id, changed_by, old_status, new_status, remarks)
         VALUES (?, ?, ?, ?, ?)`,
        [
          complaintId,
          req.user.user_id,
          prev.status,
          status,
          remarks || `Status updated from ${prev.status} to ${status}`,
        ]
      );

      return res.json({
        message: 'Complaint updated successfully.',
        complaint_id: complaintId,
        status,
        remarks: nextRemarks,
        assigned_to: nextAssignedTo,
      });
    } catch (err) {
      logBackendError('PUT /api/complaints/status/:id', err, { complaintId });
      const mapped = mapDatabaseErrorToHttp(err, 'Unable to update complaint status.');
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }
);

module.exports = router;
