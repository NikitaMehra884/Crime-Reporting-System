import React, { useContext } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Stack,
} from '@mui/material';
import {
  ArrowBack,
  CheckCircleOutline,
  ReportProblem,
  TrackChanges,
  VerifiedUser,
  FindInPage,
  HomeWork,
  Badge,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';

const SERVICES = [
  {
    title: 'Online Crime Complaint',
    desc: 'Submit structured incident reports with digital evidence and optional GPS coordinates.',
    icon: <ReportProblem color="secondary" />,
  },
  {
    title: 'Real-Time Case Tracking',
    desc: 'Track your complaint status and view official remarks using your unique reference ID.',
    icon: <TrackChanges color="primary" />,
  },
  {
    title: 'Character & Employee Verification',
    desc: 'Guidance on preparing identity and address documents for local police verification requests.',
    icon: <Badge color="primary" />,
  },
  {
    title: 'Tenant & Domestic Help Verification',
    desc: 'Standard safety procedures for registering tenant and household staff background checks.',
    icon: <HomeWork color="primary" />,
  },
  {
    title: 'Lost Property Reporting',
    desc: 'Document lost mobile devices, identity cards, or valuables for insurance and recovery records.',
    icon: <FindInPage color="primary" />,
  },
  {
    title: 'Verified Audit Trail',
    desc: 'Every status transition is logged with timestamps and officer remarks for transparency.',
    icon: <VerifiedUser color="success" />,
  },
];

function CitizenServices() {
  const { user } = useContext(AuthContext);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} component={RouterLink} to="/" sx={{ mb: 2 }}>
        Back to Home
      </Button>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" fontWeight={800} gutterBottom>
          Citizen Services
        </Typography>
        <Typography variant="body1" color="text.secondary" maxWidth={720}>
          Access essential safety reporting tools and citizen guidance designed to make incident reporting clear, fast, and accountable.
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {SERVICES.map((svc) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={svc.title}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ mb: 1.5 }}>{svc.icon}</Box>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  {svc.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" lineHeight={1.65}>
                  {svc.desc}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ bgcolor: '#0F172A', color: '#FFFFFF' }}>
        <CardContent sx={{ p: { xs: 3, md: 4 }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              Need to report an incident right now?
            </Typography>
            <Typography variant="body2" sx={{ color: '#CBD5E1' }}>
              Sign in to file a report or track an existing complaint reference ID.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5}>
            <Button
              variant="contained"
              color="secondary"
              component={RouterLink}
              to={user ? '/new-complaint' : '/login'}
              startIcon={<CheckCircleOutline />}
            >
              Report Crime
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}

export default CitizenServices;
