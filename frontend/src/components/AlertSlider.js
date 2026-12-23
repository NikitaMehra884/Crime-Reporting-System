import React from 'react';
import { Box, Container, Typography, Chip } from '@mui/material';
import { PhoneInTalk, ShieldOutlined } from '@mui/icons-material';

function AlertSlider() {
  return (
    <Box
      role="region"
      aria-label="Emergency and safety notice"
      sx={{
        bgcolor: '#1E293B',
        color: '#F8FAFC',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        py: 0.75,
      }}
    >
      <Container
        maxWidth="xl"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            icon={<PhoneInTalk sx={{ fontSize: 14, color: '#FFFFFF !important' }} />}
            label="EMERGENCY: 112"
            size="small"
            sx={{
              bgcolor: '#DC2626',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.72rem',
              height: 24,
            }}
          />
          <Typography variant="caption" sx={{ color: '#CBD5E1' }}>
            For immediate life-threatening emergencies, call <strong>112</strong>. Cyber fraud helpline: <strong>1930</strong>.
          </Typography>
        </Box>

        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.75, color: '#94A3B8' }}>
          <ShieldOutlined sx={{ fontSize: 15 }} />
          <Typography variant="caption">
            Filing false reports is a punishable offense under applicable law.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

export default AlertSlider;
