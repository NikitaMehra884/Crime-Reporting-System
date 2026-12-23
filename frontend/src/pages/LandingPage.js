import React, { useContext, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  ReportProblem,
  TrackChanges,
  PhoneInTalk,
  Security,
  Gavel,
  SupportAgent,
  VerifiedUser,
  Lock,
  Timeline,
  ArrowForward,
  LocalPolice,
  LocalHospital,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';

function LandingPage() {
  const { user } = useContext(AuthContext);
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  const reportTarget = user ? '/new-complaint' : '/login';
  const trackTarget = user ? '/track' : '/login';

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #1E3A8A 100%)',
          color: '#FFFFFF',
          pt: { xs: 8, md: 12 },
          pb: { xs: 10, md: 14 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={5} alignItems="center">
            <Grid size={{ xs: 12, lg: 7 }}>
              <Chip
                icon={<VerifiedUser sx={{ fontSize: 16, color: '#93C5FD !important' }} />}
                label="Encrypted Citizen Safety & Reporting Portal"
                sx={{
                  mb: 3,
                  bgcolor: 'rgba(59, 130, 246, 0.16)',
                  color: '#BFDBFE',
                  border: '1px solid rgba(147, 197, 253, 0.3)',
                  fontWeight: 600,
                }}
              />
              <Typography
                variant="h2"
                component="h1"
                sx={{
                  fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' },
                  lineHeight: 1.12,
                  mb: 2.5,
                }}
              >
                Your Safety. Your Voice.{' '}
                <Box component="span" sx={{ color: '#F87171' }}>
                  Our Priority.
                </Box>
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  color: '#CBD5E1',
                  fontWeight: 400,
                  lineHeight: 1.65,
                  mb: 4,
                  maxWidth: 620,
                  fontSize: { xs: '1rem', md: '1.15rem' },
                }}
              >
                Report incidents securely, attach digital evidence, share optional GPS coordinates,
                and track every stage of your case with a verified audit trail.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  component={RouterLink}
                  to={reportTarget}
                  variant="contained"
                  color="secondary"
                  size="large"
                  startIcon={<ReportProblem />}
                  sx={{ py: 1.5, px: 3.5, fontSize: '1rem' }}
                >
                  Report a Crime
                </Button>
                <Button
                  component={RouterLink}
                  to={trackTarget}
                  variant="outlined"
                  color="inherit"
                  size="large"
                  startIcon={<TrackChanges />}
                  sx={{
                    py: 1.5,
                    px: 3.5,
                    fontSize: '1rem',
                    borderColor: 'rgba(255,255,255,0.35)',
                    '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' },
                  }}
                >
                  Track My Complaint
                </Button>
                <Button
                  onClick={() => setEmergencyOpen(true)}
                  variant="text"
                  color="inherit"
                  size="large"
                  startIcon={<PhoneInTalk sx={{ color: '#FCA5A5' }} />}
                  sx={{
                    py: 1.5,
                    px: 2.5,
                    color: '#FECACA',
                    '&:hover': { bgcolor: 'rgba(220, 38, 38, 0.16)' },
                  }}
                >
                  Emergency Assistance
                </Button>
              </Stack>
            </Grid>

            {/* Right Trust Summary Card */}
            <Grid size={{ xs: 12, lg: 5 }}>
              <Card
                sx={{
                  bgcolor: 'rgba(255, 255, 255, 0.06)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  color: '#FFFFFF',
                  p: { xs: 2.5, md: 3.5 },
                }}
              >
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Built for Trust & Accountability
                </Typography>
                <Typography variant="body2" sx={{ color: '#CBD5E1', mb: 3 }}>
                  Every complaint is assigned a unique reference ID and protected with role-based access control.
                </Typography>
                <Stack spacing={2.5}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Lock sx={{ color: '#60A5FA', mt: 0.25 }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Role-Protected Case Access
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                        Citizens view only their own reports. Authorized officers manage assigned investigations.
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Security sx={{ color: '#34D399', mt: 0.25 }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Validated Evidence Uploads
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                        Supports photos, PDFs, and video clips up to 10 MB with strict file-type verification.
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Timeline sx={{ color: '#FBBF24', mt: 0.25 }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Real-Time Status & Audit Trail
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                        Follow every status change and official remark from submission through resolution.
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Core Services Cards */}
      <Container maxWidth="xl" sx={{ mt: -6, position: 'relative', zIndex: 3, mb: 8 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3.5 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: '#DBEAFE',
                    color: '#1E3A8A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <SupportAgent />
                </Box>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  Citizen Services
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65 }}>
                  Online complaint filing, case status tracking, verification guidance, and lost property reporting procedures.
                </Typography>
                <Button
                  component={RouterLink}
                  to="/citizen-services"
                  endIcon={<ArrowForward />}
                  size="small"
                  sx={{ px: 0 }}
                >
                  Explore Citizen Services
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3.5 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: '#FEE2E2',
                    color: '#B91C1C',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <Security />
                </Box>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  Cyber Crime Awareness
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65 }}>
                  Recognize phishing, UPI fraud, and identity theft. Access official 1930 cyber helpline and reporting steps.
                </Typography>
                <Button
                  component={RouterLink}
                  to="/cyber-crime"
                  endIcon={<ArrowForward />}
                  size="small"
                  sx={{ px: 0 }}
                >
                  View Cyber Safety Guide
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3.5 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: '#DCFCE7',
                    color: '#166534',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <Gavel />
                </Box>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  Law & RTI Information
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65 }}>
                  Understand your fundamental rights, arrest safeguards, and how to submit Right to Information requests.
                </Typography>
                <Button
                  component={RouterLink}
                  to="/law-rti"
                  endIcon={<ArrowForward />}
                  size="small"
                  sx={{ px: 0 }}
                >
                  Read Legal Resources
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* How It Works */}
      <Container maxWidth="xl" sx={{ mb: 10 }}>
        <Box sx={{ textAlign: 'center', maxWidth: 640, mx: 'auto', mb: 5 }}>
          <Typography variant="overline" color="secondary" fontWeight={700} letterSpacing={1.5}>
            SIMPLE & TRANSPARENT PROCESS
          </Typography>
          <Typography variant="h3" gutterBottom>
            How Reporting Works
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Submit a structured report in minutes and stay informed at every step.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {[
            {
              step: '01',
              title: 'Create Account & Describe Incident',
              desc: 'Sign in securely, choose a crime category, and provide clear incident details and location.',
            },
            {
              step: '02',
              title: 'Attach Evidence & Optional GPS',
              desc: 'Upload supporting photos, PDFs, or videos and optionally share GPS coordinates for faster response.',
            },
            {
              step: '03',
              title: 'Receive Reference ID & Track',
              desc: 'Get an instant tracking reference ID and monitor status updates and officer remarks in real time.',
            },
          ].map((item) => (
            <Grid size={{ xs: 12, md: 4 }} key={item.step}>
              <Card sx={{ height: '100%', p: 1 }}>
                <CardContent>
                  <Typography variant="h4" fontWeight={800} color="secondary.main" gutterBottom>
                    {item.step}
                  </Typography>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.65}>
                    {item.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Emergency Dialog */}
      <Dialog open={emergencyOpen} onClose={() => setEmergencyOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#B91C1C' }}>
          Emergency Assistance Helplines
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            If you or someone nearby is in immediate danger, please call emergency services right away instead of waiting to file an online form.
          </Typography>
          <List dense>
            <ListItem>
              <ListItemIcon><LocalPolice color="secondary" /></ListItemIcon>
              <ListItemText primary="National Emergency (Police/Fire/Medical)" secondary="Dial 112" />
            </ListItem>
            <ListItem>
              <ListItemIcon><Security color="primary" /></ListItemIcon>
              <ListItemText primary="National Cyber Crime Helpline" secondary="Dial 1930" />
            </ListItem>
            <ListItem>
              <ListItemIcon><SupportAgent color="primary" /></ListItemIcon>
              <ListItemText primary="Women Helpline / Child Helpline" secondary="Dial 1090 / 1098" />
            </ListItem>
            <ListItem>
              <ListItemIcon><LocalHospital color="secondary" /></ListItemIcon>
              <ListItemText primary="Ambulance Service" secondary="Dial 108" />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmergencyOpen(false)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default LandingPage;
