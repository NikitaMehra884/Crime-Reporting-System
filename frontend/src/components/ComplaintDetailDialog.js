import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid,
  Divider,
  Chip,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
  IconButton,
  Stack,
} from '@mui/material';
import {
  Close,
  LocationOn,
  Map as MapIcon,
  Attachment,
  OpenInNew,
  History,
  Save,
} from '@mui/icons-material';
import { complaintsApi, COMPLAINT_STATUSES } from '../services/api';
import StatusBadge from './StatusBadge';

function isImageUrl(url, name = '') {
  const target = `${url} ${name}`.toLowerCase();
  return /\.(jpg|jpeg|png|webp|gif)(\?|$|\s)/.test(target);
}

function ComplaintDetailDialog({ open, complaintId, onClose, isOfficer = false, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);

  // Officer edit states
  const [status, setStatus] = useState('Pending');
  const [remarks, setRemarks] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (!open || !complaintId) return;

    let active = true;
    setLoading(true);
    setError('');
    setSaveMessage('');

    complaintsApi
      .getById(complaintId)
      .then((data) => {
        if (!active) return;
        setComplaint(data.complaint);
        setHistory(data.history || []);
        setStatus(data.complaint.status || 'Pending');
        setRemarks(data.complaint.remarks || '');
        setAssignedTo(data.complaint.assigned_to || '');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load complaint details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, complaintId]);

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaveMessage('');

    try {
      await complaintsApi.updateStatus(complaintId, {
        status,
        remarks,
        assigned_to: assignedTo,
      });
      setSaveMessage('Case updated successfully.');
      const refreshed = await complaintsApi.getById(complaintId);
      setComplaint(refreshed.complaint);
      setHistory(refreshed.history || []);
      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update case.');
    } finally {
      setSaving(false);
    }
  };

  const hasCoordinates =
    complaint &&
    complaint.latitude !== null &&
    complaint.latitude !== undefined &&
    complaint.longitude !== null &&
    complaint.longitude !== undefined;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1.5 }}>
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {complaint ? complaint.reference_id || `Case #${complaint.complaint_id}` : 'Case Details'}
          </Typography>
          {complaint && (
            <Typography variant="caption" color="text.secondary">
              Submitted on {new Date(complaint.created_at).toLocaleString()}
            </Typography>
          )}
        </Box>
        <IconButton aria-label="Close dialog" onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ py: 3 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!loading && complaint && (
          <Stack spacing={3}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="h5" fontWeight={700}>
                {complaint.title}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip label={complaint.category || 'General'} size="small" variant="outlined" />
                <StatusBadge status={complaint.status} />
              </Stack>
            </Box>

            <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0' }}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                Incident Description
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {complaint.description}
              </Typography>
            </Box>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  REPORTED LOCATION
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mt: 0.5 }}>
                  <LocationOn fontSize="small" color="secondary" />
                  <Typography variant="body2">
                    {complaint.location}
                    {complaint.city ? `, ${complaint.city}` : ''}
                    {complaint.state ? `, ${complaint.state}` : ''}
                  </Typography>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  GPS COORDINATES
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  {hasCoordinates ? (
                    <Button
                      size="small"
                      variant="outlined"
                      color="secondary"
                      startIcon={<MapIcon />}
                      endIcon={<OpenInNew fontSize="small" />}
                      href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on Map ({complaint.latitude}, {complaint.longitude})
                    </Button>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Not shared by reporter
                    </Typography>
                  )}
                </Box>
              </Grid>

              {complaint.incident_date && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    INCIDENT DATE & TIME
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {new Date(complaint.incident_date).toLocaleString()}
                  </Typography>
                </Grid>
              )}

              {complaint.assigned_to && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    ASSIGNED OFFICER / UNIT
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }} fontWeight={600}>
                    {complaint.assigned_to}
                  </Typography>
                </Grid>
              )}
            </Grid>

            {/* Evidence Section */}
            <Box>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                Attached Evidence
              </Typography>
              {complaint.evidence_url ? (
                <Box sx={{ p: 2, border: '1px solid #E2E8F0', borderRadius: 2 }}>
                  {isImageUrl(complaint.evidence_url, complaint.evidence_name) && (
                    <Box sx={{ mb: 1.5 }}>
                      <img
                        src={complaint.evidence_url}
                        alt={complaint.evidence_name || 'Complaint evidence'}
                        style={{ maxWidth: '100%', maxHeight: 280, borderRadius: 8, objectFit: 'contain' }}
                      />
                    </Box>
                  )}
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Attachment />}
                    endIcon={<OpenInNew fontSize="small" />}
                    href={complaint.evidence_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open {complaint.evidence_name || 'Evidence File'}
                  </Button>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No evidence file attached.
                </Typography>
              )}
            </Box>

            {/* Officer Case Management Form */}
            {isOfficer && (
              <Box
                component="form"
                onSubmit={handleSaveUpdate}
                sx={{ p: 2.5, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #CBD5E1' }}
              >
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                  Update Case Status & Remarks
                </Typography>
                {saveMessage && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {saveMessage}
                  </Alert>
                )}
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      label="Case Status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      {COMPLAINT_STATUSES.map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Assigned Officer / Unit"
                      placeholder="e.g., Insp. R. Sharma (Cyber Cell)"
                      value={assignedTo}
                      onChange={(e) => setAssignedTo(e.target.value)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      size="small"
                      label="Official Remarks / Action Taken"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </Grid>
                </Grid>
                <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Save />}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Case Update'}
                  </Button>
                </Box>
              </Box>
            )}

            {/* Audit Trail / Timeline */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <History fontSize="small" color="primary" />
                <Typography variant="subtitle2" fontWeight={700}>
                  Case Activity Timeline
                </Typography>
              </Box>
              {history.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No activity recorded yet.
                </Typography>
              ) : (
                <Stack spacing={1.5} sx={{ pl: 2, borderLeft: '2px solid #CBD5E1' }}>
                  {history.map((item) => (
                    <Box key={item.history_id} sx={{ position: 'relative' }}>
                      <Box
                        sx={{
                          position: 'absolute',
                          left: -21,
                          top: 5,
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          bgcolor: '#1D4ED8',
                        }}
                      />
                      <Typography variant="body2" fontWeight={600}>
                        {item.old_status ? `${item.old_status} → ${item.new_status}` : item.new_status}
                      </Typography>
                      {item.remarks && (
                        <Typography variant="body2" color="text.secondary">
                          {item.remarks}
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.created_at).toLocaleString()}
                        {item.changed_by_name ? ` • ${item.changed_by_name}` : ''}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ComplaintDetailDialog;
