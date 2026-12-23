const sgMail = require('@sendgrid/mail');
const config = require('../config/env');
const db = require('../db');
const { extractErrorDetails } = require('./errors');

const isSendGridKeyPresent = Boolean(config.sendgridApiKey && config.sendgridApiKey.trim().length > 0);
const isSenderPresent = Boolean(config.emailFrom && config.emailFrom.trim().length > 0);

if (isSendGridKeyPresent) {
  sgMail.setApiKey(config.sendgridApiKey.trim());
} else {
  console.warn('WARNING: SENDGRID_API_KEY is missing. Police/Admin email notifications are disabled until configured in backend/.env.');
}

if (isSendGridKeyPresent && !isSenderPresent) {
  console.warn('WARNING: EMAIL_FROM (or SENDER_EMAIL) is missing. Email notifications require a verified sender address.');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function resolveRecipients() {
  const recipients = new Set([
    ...config.policeNotificationEmails,
    ...config.adminNotificationEmails,
  ]);

  try {
    const users = await db.all(
      "SELECT email FROM Users WHERE role IN ('police', 'admin') AND email IS NOT NULL AND email <> ''"
    );
    for (const row of users) {
      if (row.email && row.email.trim()) {
        recipients.add(row.email.trim());
      }
    }
  } catch (err) {
    const details = extractErrorDetails(err);
    console.warn('Unable to query police/admin emails from Users table:', details.message);
  }

  return Array.from(recipients);
}

function buildComplaintEmailTemplate(payload) {
  const {
    referenceId,
    complaintId,
    title,
    category,
    incidentDate,
    location,
    city,
    state,
    citizenName,
    description,
    submittedAt,
    evidenceName,
    hasEvidence,
    status,
  } = payload;

  const refDisplay = referenceId || `CRS-${complaintId}`;
  const subject = `New Crime Complaint Registered | CRS - ${refDisplay}`;
  const fullLocation = [location, city, state].filter(Boolean).join(', ');
  const dashboardUrl = `${config.frontendUrl}/dashboard`;
  const submittedDisplay = submittedAt ? new Date(submittedAt).toLocaleString() : new Date().toLocaleString();
  const incidentDisplay = incidentDate ? new Date(incidentDate).toLocaleString() : 'Not specified';
  const evidenceDisplay = hasEvidence
    ? `Attached (${evidenceName || 'Digital Evidence File'} — view securely inside the Officer Dashboard)`
    : 'No evidence file attached';

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background-color:#0f172a;padding:24px 28px;border-bottom:4px solid #dc2626;">
              <p style="margin:0;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#93c5fd;font-weight:700;">
                CivicShield Crime Reporting System
              </p>
              <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;color:#ffffff;">
                New Crime Complaint Registered
              </h1>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 28px;">
              <div style="background-color:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:14px 16px;margin-bottom:20px;">
                <p style="margin:0;font-size:12px;color:#1e40af;font-weight:700;text-transform:uppercase;">
                  Complaint Reference ID
                </p>
                <p style="margin:4px 0 0;font-size:20px;font-weight:800;color:#0f172a;">
                  ${escapeHtml(refDisplay)}
                </p>
              </div>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">
                <tr>
                  <td style="padding:8px 0;color:#475569;width:36%;vertical-align:top;"><strong>Title</strong></td>
                  <td style="padding:8px 0;color:#0f172a;">${escapeHtml(title)}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Category</strong></td>
                  <td style="padding:8px 0;color:#0f172a;">${escapeHtml(category || 'General')}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Status</strong></td>
                  <td style="padding:8px 0;color:#b45309;font-weight:700;">${escapeHtml(status || 'Pending')}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Reported By</strong></td>
                  <td style="padding:8px 0;color:#0f172a;">${escapeHtml(citizenName || 'Registered Citizen')}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Incident Location</strong></td>
                  <td style="padding:8px 0;color:#0f172a;">${escapeHtml(fullLocation)}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Incident Date/Time</strong></td>
                  <td style="padding:8px 0;color:#0f172a;">${escapeHtml(incidentDisplay)}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Submitted On</strong></td>
                  <td style="padding:8px 0;color:#0f172a;">${escapeHtml(submittedDisplay)}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Evidence</strong></td>
                  <td style="padding:8px 0;color:#0f172a;">${escapeHtml(evidenceDisplay)}</td>
                </tr>
              </table>

              <div style="margin-top:20px;padding:16px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
                <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#0f172a;">Complaint Description</p>
                <p style="margin:0;font-size:14px;line-height:1.6;color:#334155;white-space:pre-wrap;">${escapeHtml(description)}</p>
              </div>

              <div style="margin-top:24px;text-align:center;">
                <a href="${escapeHtml(dashboardUrl)}" style="display:inline-block;background-color:#1e3a8a;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;">
                  Open Authorized Officer Dashboard
                </a>
              </div>

              <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:#64748b;">
                Action Required: Authorized police and administrative personnel should sign in to the dashboard to review full case details, inspect attached evidence securely, and update case status.
              </p>
            </td>
          </tr>

          <tr>
            <td style="background-color:#f8fafc;padding:16px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
              Automated notification from CivicShield Crime Reporting System. Do not reply with sensitive credentials.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const text = [
    'CivicShield Crime Reporting System - New Crime Complaint Registered',
    `Reference ID: ${refDisplay}`,
    `Title: ${title}`,
    `Category: ${category || 'General'}`,
    `Status: ${status || 'Pending'}`,
    `Reported By: ${citizenName || 'Registered Citizen'}`,
    `Location: ${fullLocation}`,
    `Incident Date/Time: ${incidentDisplay}`,
    `Submitted On: ${submittedDisplay}`,
    `Evidence: ${evidenceDisplay}`,
    '',
    'Description:',
    description,
    '',
    `Review securely in the Officer Dashboard: ${dashboardUrl}`,
  ].join('\n');

  return { subject, html, text };
}

async function recordNotificationStatus(complaintId, status, errorMessage = null) {
  if (!complaintId) return;
  try {
    await db.run(
      'UPDATE Complaints SET email_notification_status = ?, email_notification_error = ? WHERE complaint_id = ?',
      [status, errorMessage, complaintId]
    );
  } catch (err) {
    const details = extractErrorDetails(err);
    console.warn(`Failed to record email notification status for complaint ${complaintId}:`, details.message);
  }
}

async function sendWithRetry(msg, sendFn, maxAttempts = 2) {
  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await sendFn(msg);
      return response;
    } catch (err) {
      lastErr = err;
      const statusCode = err?.code || err?.response?.statusCode;
      const isTransient = !statusCode || statusCode >= 500;
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 300));
    }
  }
  throw lastErr;
}

async function sendComplaintNotification(payload, options = {}) {
  const sendFn = options.sendFn || ((msg) => sgMail.sendMultiple(msg));

  if (!isSendGridKeyPresent && !options.sendFn) {
    const reason = 'SENDGRID_API_KEY is not configured.';
    await recordNotificationStatus(payload.complaintId, 'skipped', reason);
    return { sent: false, status: 'skipped', message: reason };
  }

  if (!isSenderPresent && !options.emailFrom) {
    const reason = 'EMAIL_FROM (or SENDER_EMAIL) is not configured.';
    await recordNotificationStatus(payload.complaintId, 'skipped', reason);
    return { sent: false, status: 'skipped', message: reason };
  }

  const recipients = options.recipients || (await resolveRecipients());
  if (!recipients || recipients.length === 0) {
    const reason = 'No police/admin notification email recipients configured.';
    await recordNotificationStatus(payload.complaintId, 'skipped', reason);
    return { sent: false, status: 'skipped', message: reason };
  }

  const { subject, html, text } = buildComplaintEmailTemplate(payload);

  const msg = {
    to: recipients,
    from: options.emailFrom || config.emailFrom,
    subject,
    text,
    html,
  };

  try {
    const sgResponse = await sendWithRetry(msg, sendFn, 2);
    const firstResp = Array.isArray(sgResponse) ? sgResponse[0] : sgResponse;
    const statusCode = firstResp?.statusCode || 202;

    if (statusCode < 200 || statusCode >= 300) {
      throw new Error(`Unexpected email provider status code: ${statusCode}`);
    }

    await recordNotificationStatus(payload.complaintId, 'sent', null);
    return {
      sent: true,
      status: 'sent',
      recipientsCount: recipients.length,
      subject,
    };
  } catch (err) {
    const providerErrors = err?.response?.body?.errors
      ? err.response.body.errors.map((e) => e.message).join('; ')
      : '';
    const details = extractErrorDetails(err);
    const errorMessage = providerErrors || details.message;

    console.error('SendGrid Notification Error:', {
      complaintId: payload.complaintId,
      referenceId: payload.referenceId,
      error: errorMessage,
    });

    await recordNotificationStatus(payload.complaintId, 'failed', errorMessage);
    return {
      sent: false,
      status: 'failed',
      message: errorMessage,
    };
  }
}

module.exports = {
  sendComplaintNotification,
  buildComplaintEmailTemplate,
  resolveRecipients,
  isSendGridKeyPresent,
  isSenderPresent,
};
