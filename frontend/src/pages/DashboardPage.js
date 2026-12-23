import React, { useState, useEffect, useContext, useCallback } from 'react';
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
  TablePagination,
  Alert,
  Skeleton,
  InputAdornment,
  LinearProgress,
  Chip,
  Stack,
} from '@mui/material';
import {
  Search,
  Map as MapIcon,
  Visibility,
  Assignment,
  Schedule,
  Autorenew,
  CheckCircleOutline,
  Refresh,
  Attachment,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import {
  complaintsApi,
  COMPLAINT_STATUSES,
  CRIME_CATEGORIES,
} from '../services/api';
import StatusBadge from '../components/StatusBadge';
import ComplaintDetailDialog from '../components/ComplaintDetailDialog';

function DashboardPage() {
  const { user } = useContext(AuthContext);

  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    byCategory: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectedId, setSelectedId] = useState(null);

  const fetchComplaints = useCallback(() => {
    setLoading(true);
    setError('');
    complaintsApi
      .getAllComplaints({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
        page: page + 1,
        limit: rowsPerPage,
      })
      .then((data) => {
        setComplaints(data.complaints || []);
        setTotal(data.total || 0);
        if (data.stats) setStats(data.stats);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load complaints.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [search, statusFilter, categoryFilter, fromDate, toDate, page, rowsPerPage]);

  useEffect(() => {
    if (user) {
      fetchComplaints();
    }
  }, [user, fetchComplaints]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setCategoryFilter('');
    setFromDate('');
    setToDate('');
    setPage(0);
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
            Case Management Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Signed in as <strong>{user?.full_name || user?.username}</strong> ({user?.role === 'admin' ? 'Administrator' : 'Police Officer'})
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchComplaints} disabled={loading}>
          Refresh Data
        </Button>
      </Box>

      {/* Real-Data Analytics Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {[
          { label: 'Total Cases', value: stats.total, icon: <Assignment />, color: '#1E3A8A', bg: '#DBEAFE' },
          { label: 'Pending Review', value: stats.pending, icon: <Schedule />, color: '#B45309', bg: '#FEF3C7' },
          { label: 'Under Investigation', value: stats.inProgress, icon: <Autorenew />, color: '#1D4ED8', bg: '#E0E7FF' },
          { label: 'Resolved Cases', value: stats.resolved, icon: <CheckCircleOutline />, color: '#15803D', bg: '#DCFCE7' },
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

      {/* Category Breakdown (only rendered when real data exists) */}
      {stats.byCategory && stats.byCategory.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Reported Categories Distribution
            </Typography>
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              {stats.byCategory.slice(0, 4).map((item) => {
                const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                return (
                  <Grid size={{ xs: 12, sm: 6, md: 3 }} key={item.category}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" fontWeight={600}>{item.category}</Typography>
                      <Typography variant="caption" color="text.secondary">{item.count} ({pct}%)</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={pct} sx={{ height: 6, borderRadius: 3 }} />
                  </Grid>
                );
              })}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Search & Filter Bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search ID, reference, location, reporter..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">All</MenuItem>
                {COMPLAINT_STATUSES.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">All</MenuItem>
                {CRIME_CATEGORIES.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 1.75 }}>
              <TextField
                type="date"
                fullWidth
                size="small"
                label="From"
                InputLabelProps={{ shrink: true }}
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(0);
                }}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 1.75 }}>
              <TextField
                type="date"
                fullWidth
                size="small"
                label="To"
                InputLabelProps={{ shrink: true }}
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(0);
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 0.5 }}>
              <Button size="small" onClick={handleResetFilters}>
                Clear
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Cases Data Table */}
      <Card>
        <TableContainer>
          <Table aria-label="Case management table">
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Reference</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Title & Category</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>GPS</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Evidence</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  Manage
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={8}>
                      <Skeleton height={40} />
                    </TableCell>
                  </TableRow>
                ))
              ) : complaints.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <Typography variant="subtitle1" fontWeight={700}>
                      No complaints match your current filters
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Try clearing filters or refreshing data.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                complaints.map((c) => {
                  const hasCoords =
                    c.latitude !== null &&
                    c.latitude !== undefined &&
                    c.longitude !== null &&
                    c.longitude !== undefined;
                  return (
                    <TableRow hover key={c.complaint_id}>
                      <TableCell sx={{ fontWeight: 700, color: 'primary.light', whiteSpace: 'nowrap' }}>
                        {c.reference_id || `#${c.complaint_id}`}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {c.title}
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                          <Chip label={c.category || 'General'} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />
                          {c.reporter_name && (
                            <Typography variant="caption" color="text.secondary">
                              by {c.reporter_name}
                            </Typography>
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell>{c.location}</TableCell>
                      <TableCell>
                        {hasCoords ? (
                          <Button
                            size="small"
                            variant="outlined"
                            color="secondary"
                            startIcon={<MapIcon />}
                            href={`https://www.google.com/maps?q=${c.latitude},${c.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Map
                          </Button>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            Not Shared
                          </Typography>
                        )}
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
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {new Date(c.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<Visibility />}
                          onClick={() => setSelectedId(c.complaint_id)}
                        >
                          Manage
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 25, 50]}
        />
      </Card>

      <ComplaintDetailDialog
        open={Boolean(selectedId)}
        complaintId={selectedId}
        onClose={() => setSelectedId(null)}
        isOfficer={true}
        onUpdated={fetchComplaints}
      />
    </Container>
  );
}

export default DashboardPage;
