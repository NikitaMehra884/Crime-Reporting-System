import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Container, Card, CardContent, Typography, Button, Stack } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';

const POLICY_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect account registration details (name, email, username) and incident report data (title, category, description, address, optional GPS coordinates, and optional evidence files) solely for case processing and tracking.',
      },
      {
        heading: 'Access & Data Protection',
        body: 'Passwords are hashed using bcrypt. Complaint records and evidence links are restricted by role-based access control so citizens only view their own submissions and authorized officers only access cases permitted by their role.',
      },
      {
        heading: 'Location Privacy',
        body: 'GPS coordinate sharing is strictly optional and consent-based. You may submit a report using a manual street address without enabling browser location.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Truthful Reporting',
        body: 'Users must provide accurate and truthful information when submitting complaints. Deliberately filing false or fabricated reports may carry legal consequences under applicable law.',
      },
      {
        heading: 'Account Responsibility',
        body: 'Keep your login credentials confidential. Public registration creates citizen accounts only; law enforcement and administrative accounts are provisioned exclusively through authorized administrative channels.',
      },
      {
        heading: 'Emergency Disclaimer',
        body: 'This portal is not a substitute for live emergency dispatch. If you face an immediate threat, dial 112 (or your local emergency number) immediately.',
      },
    ],
  },
  accessibility: {
    title: 'Accessibility Statement',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Our Commitment',
        body: 'CivicShield CRS is designed to be usable across desktop, tablet, and mobile devices, supporting keyboard navigation, clear focus indicators, semantic headings, and high-contrast status indicators.',
      },
      {
        heading: 'Reduced Motion & Assistive Tech',
        body: 'The interface respects system-level prefers-reduced-motion preferences and avoids auto-scrolling marquees or flashing elements.',
      },
    ],
  },
};

function PolicyPage({ type = 'privacy' }) {
  const doc = POLICY_CONTENT[type] || POLICY_CONTENT.privacy;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} component={RouterLink} to="/" sx={{ mb: 2 }}>
        Back to Home
      </Button>
      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Typography variant="h3" fontWeight={800} gutterBottom>
            {doc.title}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 3 }}>
            Last updated: {doc.updated}
          </Typography>

          <Stack spacing={3}>
            {doc.sections.map((sec) => (
              <div key={sec.heading}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  {sec.heading}
                </Typography>
                <Typography variant="body2" color="text.secondary" lineHeight={1.75}>
                  {sec.body}
                </Typography>
              </div>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}

export default PolicyPage;
