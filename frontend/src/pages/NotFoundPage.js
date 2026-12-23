import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Container, Box, Typography, Button } from '@mui/material';
import { Home } from '@mui/icons-material';

function NotFoundPage() {
  return (
    <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
      <Typography variant="h2" fontWeight={800} color="primary" gutterBottom>
        404
      </Typography>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Page Not Found
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        The page you requested does not exist or has been moved.
      </Typography>
      <Box>
        <Button variant="contained" component={RouterLink} to="/" startIcon={<Home />}>
          Return to Home
        </Button>
      </Box>
    </Container>
  );
}

export default NotFoundPage;
