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

CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON Complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON Complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_reference_id ON Complaints(reference_id);
CREATE INDEX IF NOT EXISTS idx_history_complaint_id ON ComplaintHistory(complaint_id);
