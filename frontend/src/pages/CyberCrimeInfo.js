import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Alert,
  Stack,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  ArrowBack,
  PhoneInTalk,
  Phishing,
  QrCodeScanner,
  PersonOff,
  CheckCircleOutline,
  OpenInNew,
} from '@mui/icons-material';

function CyberCrimeInfo() {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} component={RouterLink} to="/" sx={{ mb: 2 }}>
        Back to Home
      </Button>

      <Typography variant="h3" fontWeight={800} gutterBottom>
        Cyber Crime Awareness
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 740 }}>
        Stay alert against online financial fraud, phishing, and identity theft. Immediate reporting increases the chance of freezing fraudulent transactions.
      </Typography>

      <Alert
        severity="error"
        icon={<PhoneInTalk />}
        sx={{ mb: 4, p: 2.5, alignItems: 'center' }}
        action={
          <Button
            color="error"
            variant="contained"
            size="small"
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            endIcon={<OpenInNew />}
          >
            cybercrime.gov.in
          </Button>
        }
      >
        <Typography variant="subtitle1" fontWeight={700}>
          National Cyber Crime Helpline: Dial 1930
        </Typography>
        <Typography variant="body2">
          Report financial cyber fraud immediately by calling 1930 or filing on the official National Cyber Crime Reporting Portal.
        </Typography>
      </Alert>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          {
            title: 'Phishing & Fake Links',
            desc: 'Fraudulent emails, SMS, or WhatsApp links impersonating banks or utilities to steal credentials.',
            icon: <Phishing color="secondary" />,
          },
          {
            title: 'UPI & QR Code Scams',
            desc: 'Scammers asking you to scan a QR code or enter your UPI PIN to "receive" money — PIN is only for sending.',
            icon: <QrCodeScanner color="secondary" />,
          },
          {
            title: 'Identity Theft & Impersonation',
            desc: 'Using stolen photos or personal details to create fake social accounts and solicit money from contacts.',
            icon: <PersonOff color="secondary" />,
          },
        ].map((threat) => (
          <Grid size={{ xs: 12, md: 4 }} key={threat.title}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ mb: 1.5 }}>{threat.icon}</Box>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  {threat.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" lineHeight={1.65}>
                  {threat.desc}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent sx={{ p: 3.5 }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Essential Cyber Safety Practices
          </Typography>
          <List>
            {[
              'Never share OTPs, ATM PINs, CVV numbers, or UPI PINs with anyone.',
              'Verify sender domains and avoid clicking shortened or unsolicited links.',
              'Enable Two-Factor Authentication (2FA) on email, banking, and social accounts.',
              'Preserve screenshots, transaction IDs, and URLs as evidence before blocking suspects.',
            ].map((tip) => (
              <ListItem key={tip} disableGutters>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <CheckCircleOutline color="success" />
                </ListItemIcon>
                <ListItemText primary={tip} />
              </ListItem>
            ))}
          </List>
          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button variant="contained" component={RouterLink} to="/new-complaint">
              Report Cyber Incident Here
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}

export default CyberCrimeInfo;
