import React from 'react';
import { Box, Container, Typography, Stack, Chip } from '@mui/material';
import { LocalPolice, Security, LocalHospital, SupportAgent } from '@mui/icons-material';

const HELPLINES = [
  { label: 'Emergency', number: '112', icon: <LocalPolice fontSize="small" /> },
  { label: 'Cyber Crime', number: '1930', icon: <Security fontSize="small" /> },
  { label: 'Women Helpline', number: '1090', icon: <SupportAgent fontSize="small" /> },
  { label: 'Ambulance', number: '108', icon: <LocalHospital fontSize="small" /> },
  { label: 'Child Helpline', number: '1098', icon: <SupportAgent fontSize="small" /> },
];

function BottomHelpline() {
  return (
    <Box
      sx={{
        bgcolor: '#F1F5F9',
        borderTop: '1px solid #E2E8F0',
        py: 2,
      }}
    >
      <Container maxWidth="xl">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
        >
          <Typography variant="body2" fontWeight={700} color="text.primary">
            24/7 National Emergency Helplines:
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            {HELPLINES.map((item) => (
              <Chip
                key={item.number}
                icon={item.icon}
                label={`${item.label}: ${item.number}`}
                component="a"
                href={`tel:${item.number}`}
                clickable
                size="small"
                sx={{
                  bgcolor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  fontWeight: 600,
                  color: '#0F172A',
                  '& .MuiChip-icon': { color: '#DC2626' },
                }}
              />
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}

export default BottomHelpline;
