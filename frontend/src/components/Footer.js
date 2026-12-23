import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Container, Grid, Typography, Link, Stack, Divider } from '@mui/material';
import { Shield, PhoneInTalk, OpenInNew } from '@mui/icons-material';

function Footer() {
  const year = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#0F172A',
        color: '#E2E8F0',
        pt: 6,
        pb: 4,
        mt: 'auto',
        borderTop: '3px solid #DC2626',
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={4}>
          {/* Brand */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5 }}>
              <Shield sx={{ color: '#EF4444', fontSize: 28 }} />
              <Typography variant="h6" fontWeight={800} color="#FFFFFF">
                CivicShield CRS
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: '#94A3B8', lineHeight: 1.7, maxWidth: 360 }}>
              An independent digital citizen safety and crime reporting platform built to streamline
              incident reporting, evidence preservation, and transparent case tracking.
            </Typography>
          </Grid>

          {/* Quick Navigation */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} color="#FFFFFF" gutterBottom>
              Quick Navigation
            </Typography>
            <Stack spacing={1}>
              <Link component={RouterLink} to="/" color="#94A3B8" underline="hover" variant="body2">
                Home
              </Link>
              <Link component={RouterLink} to="/citizen-services" color="#94A3B8" underline="hover" variant="body2">
                Citizen Services
              </Link>
              <Link component={RouterLink} to="/cyber-crime" color="#94A3B8" underline="hover" variant="body2">
                Cyber Crime Awareness
              </Link>
              <Link component={RouterLink} to="/law-rti" color="#94A3B8" underline="hover" variant="body2">
                Law & RTI Information
              </Link>
              <Link component={RouterLink} to="/new-complaint" color="#94A3B8" underline="hover" variant="body2">
                Report a Crime
              </Link>
            </Stack>
          </Grid>

          {/* Policies & Legal */}
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} color="#FFFFFF" gutterBottom>
              Policies
            </Typography>
            <Stack spacing={1}>
              <Link component={RouterLink} to="/privacy-policy" color="#94A3B8" underline="hover" variant="body2">
                Privacy Policy
              </Link>
              <Link component={RouterLink} to="/terms" color="#94A3B8" underline="hover" variant="body2">
                Terms & Conditions
              </Link>
              <Link component={RouterLink} to="/accessibility" color="#94A3B8" underline="hover" variant="body2">
                Accessibility
              </Link>
            </Stack>
          </Grid>

          {/* Verified Emergency Resources */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} color="#FFFFFF" gutterBottom>
              Verified Official Resources
            </Typography>
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#FCA5A5' }}>
                <PhoneInTalk fontSize="small" />
                <Typography variant="body2" fontWeight={600}>
                  Emergency Dial: 112 | Cyber: 1930
                </Typography>
              </Box>
              <Link
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                color="#93C5FD"
                underline="hover"
                variant="body2"
                sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
              >
                National Cyber Crime Portal <OpenInNew sx={{ fontSize: 14 }} />
              </Link>
              <Link
                href="https://rtionline.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                color="#93C5FD"
                underline="hover"
                variant="body2"
                sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
              >
                RTI Online Portal <OpenInNew sx={{ fontSize: 14 }} />
              </Link>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.1)' }} />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 1,
          }}
        >
          <Typography variant="caption" color="#94A3B8">
            © {year} CivicShield Crime Reporting System. All rights reserved.
          </Typography>
          <Typography variant="caption" color="#64748B">
            Independent Citizen Safety Portal • Encrypted TLS & Role-Based Access
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

export default Footer;
