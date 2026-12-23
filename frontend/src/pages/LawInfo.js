import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  Stack,
} from '@mui/material';
import { ExpandMore, ArrowBack, Gavel, OpenInNew } from '@mui/icons-material';

function LawInfo() {
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} component={RouterLink} to="/" sx={{ mb: 2 }}>
        Back to Home
      </Button>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
        <Gavel color="primary" fontSize="large" />
        <Typography variant="h3" fontWeight={800}>
          Law & RTI Information
        </Typography>
      </Box>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Educational overview of fundamental constitutional rights, legal safeguards, and how to use the Right to Information (RTI) Act.
      </Typography>

      <Card sx={{ mb: 4 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography fontWeight={700}>What is RTI (Right to Information)?</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                The Right to Information Act empowers citizens to request information from any public authority. Under standard procedure, the designated Public Information Officer (PIO) is required to respond within 30 days (or 48 hours where life or liberty is concerned).
              </Typography>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography fontWeight={700}>Fundamental Rights (Constitution of India)</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary" lineHeight={1.8}>
                • Right to Equality (Articles 14–18)<br />
                • Right to Freedom (Articles 19–22)<br />
                • Right against Exploitation (Articles 23–24)<br />
                • Right to Constitutional Remedies (Article 32)
              </Typography>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography fontWeight={700}>Rights of an Arrested Person</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary" lineHeight={1.8}>
                • Right to be informed of the grounds of arrest.<br />
                • Right to be produced before a magistrate within 24 hours.<br />
                • Right to consult and be defended by a legal practitioner.<br />
                • Right to medical examination and notification of a relative or friend.
              </Typography>
            </AccordionDetails>
          </Accordion>
        </CardContent>
      </Card>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <Button
          variant="contained"
          href="https://rtionline.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          endIcon={<OpenInNew />}
        >
          Visit Official RTI Online Portal
        </Button>
        <Button variant="outlined" component={RouterLink} to="/citizen-services">
          View Citizen Services
        </Button>
      </Stack>
    </Container>
  );
}

export default LawInfo;
