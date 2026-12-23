function extractErrorDetails(err) {
  if (!err) {
    return { message: 'Unknown error', code: 'UNKNOWN' };
  }

  let message = err.message || '';
  let code = err.code || '';

  if (Array.isArray(err.errors) && err.errors.length > 0) {
    const subMessages = err.errors
      .map((e) => e.message || e.code || String(e))
      .filter(Boolean);
    if (!message && subMessages.length > 0) {
      message = subMessages.join('; ');
    }
    if (!code && err.errors[0].code) {
      code = err.errors[0].code;
    }
  }

  if (!message) {
    message = code ? `Error (${code})` : String(err);
  }

  return {
    message,
    code: code || undefined,
    errno: err.errno || undefined,
  };
}

function logBackendError(operation, err, context = {}) {
  const details = extractErrorDetails(err);
  console.error(`[${operation}] Error:`, {
    ...details,
    ...context,
  });
  return details;
}

function mapDatabaseErrorToHttp(err, fallbackMessage) {
  const details = extractErrorDetails(err);
  const code = details.code;

  if (code === 'SQLITE_CANTOPEN' || code === 'SQLITE_NOTADB' || code === 'ENOENT') {
    return {
      status: 503,
      message: `SQLite database is unavailable (${code}). Check SQLITE_DB_PATH and file permissions.`,
    };
  }

  if (code === 'SQLITE_BUSY') {
    return {
      status: 503,
      message: 'Database is temporarily busy. Please retry in a moment.',
    };
  }

  if (code === 'SQLITE_CONSTRAINT' || code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return {
      status: 409,
      message: 'An account with this username or email already exists.',
    };
  }

  return {
    status: 500,
    message: fallbackMessage,
  };
}

module.exports = {
  extractErrorDetails,
  logBackendError,
  mapDatabaseErrorToHttp,
};
