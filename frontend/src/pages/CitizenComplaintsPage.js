import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Skeleton,
  InputAdornment,
  Stack,
  Chip,
} from '@mui/material';
import {
  AddCircleOutline,
  Search,
  Visibility,
  Assignment,
  Schedule,
  Autorenew,
  CheckCircleOutline,
  Attachment,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import { complaintsApi, COMPLAINT_STATUSES } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import ComplaintDetailDialog from '../components/ComplaintDetailDialog';

function CitizenComplaintsPage() {
  const { user } = useContext(AuthContext);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const fetchMyComplaints = useCallback(() => {
    setLoading(true);
    setError('');
    complaintsApi
      .getMyComplaints()
      .then((data) => {
        setComplaints(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load your complaints. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (user) {
      fetchMyComplaints();
    }
  }, [user, fetchMyComplaints]);

  const filtered = complaints.filter((c) => {
    const matchesStatus = !statusFilter || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (c.reference_id || '').toLowerCase().includes(q) ||
      String(c.complaint_id).includes(q) ||
      (c.title || '').toLowerCase().includes(q) ||
      (c.location || '').toLowerCase().includes(q) ||
      (c.category || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === 'Pending').length,
    inProgress: complaints.filter((c) => c.status === 'In Progress').length,
    resolved: complaints.filter((c) => c.status === 'Resolved').length,
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Welcome back, {user?.full_name || user?.username}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track your submitted complaints, review official updates, and manage evidence.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="secondary"
          size="large"
          startIcon={<AddCircleOutline />}
          component={RouterLink}
          to="/new-complaint"
        >
          File New Complaint
        </Button>
      </Box>

      {/* Summary KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {[
          { label: 'Total Submitted', value: stats.total, icon: <Assignment />, color: '#1E3A8A', bg: '#DBEAFE' },
          { label: 'Pending Review', value: stats.pending, icon: <Schedule />, color: '#B45309', bg: '#FEF3C7' },
          { label: 'In Progress', value: stats.inProgress, icon: <Autorenew />, color: '#1D4ED8', bg: '#E0E7FF' },
          { label: 'Resolved', value: stats.resolved, icon: <CheckCircleOutline />, color: '#15803D', bg: '#DCFCE7' },
        ].map((kpi) => (
          <Grid size={{ xs: 6, md: 3 }} key={kpi.label}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2.5 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {kpi.label}
                  </Typography>
                  <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                    {loading ? '-' : kpi.value}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: kpi.bg,
                    color: kpi.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {kpi.icon}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Search & Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by Reference ID (e.g., CRS-2026-...), title, category, or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="">All Statuses</MenuItem>
                {COMPLAINT_STATUSES.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={fetchMyComplaints}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Complaints Table */}
      <Card>
        <TableContainer>
          <Table aria-label="My complaints table">
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Reference ID</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Title & Category</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Reported On</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Evidence</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell colSpan={7}>
                      <Skeleton height={38} />
                    </TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                      {complaints.length === 0 ? 'No complaints submitted yet' : 'No matching complaints found'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {complaints.length === 0
                        ? 'Click "File New Complaint" to report an incident.'
                        : 'Try adjusting your search query or status filter.'}
                    </Typography>
                    {complaints.length === 0 && (
                      <Button variant="contained" component={RouterLink} to="/new-complaint">
                        File Your First Report
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((c) => (
                  <TableRow hover key={c.complaint_id}>
                    <TableCell sx={{ fontWeight: 700, color: 'primary.light', whiteSpace: 'nowrap' }}>
                      {c.reference_id || `#${c.complaint_id}`}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {c.title}
                      </Typography>
                      <Chip label={c.category || 'General'} size="small" variant="outlined" sx={{ mt: 0.5, height: 20, fontSize: '0.7rem' }} />
                    </TableCell>
                    <TableCell>{c.location}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {new Date(c.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={c.status} />
                    </TableCell>
                    <TableCell>
                      {c.evidence_url ? (
                        <Button
                          size="small"
                          variant="text"
                          startIcon={<Attachment />}
                          href={c.evidence_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View
                        </Button>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          None
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" justifyContent="flex-end">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Visibility />}
                          onClick={() => setSelectedId(c.complaint_id)}
                        >
                          Details
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <ComplaintDetailDialog
        open={Boolean(selectedId)}
        complaintId={selectedId}
        onClose={() => setSelectedId(null)}
        isOfficer={false}
      />
    </Container>
  );
}

export default CitizenComplaintsPage;
