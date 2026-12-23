import React, { useState, useContext } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  Grid,
  Alert,
  LinearProgress,
  CircularProgress,
  Stack,
  Chip,
  Divider,
  IconButton,
} from '@mui/material';
import {
  LocationOn,
  UploadFile,
  DeleteOutline,
  CheckCircleOutline,
  ArrowBack,
  ArrowForward,
  Send,
  Edit,
  MyLocation,
  Refresh,
  VerifiedUser,
  ErrorOutline,
  OpenInNew,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import { complaintsApi, CRIME_CATEGORIES } from '../services/api';

const STEPS = ['Crime Information', 'Location', 'Evidence', 'Review & Submit'];
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'video/mp4',
  'video/quicktime',
  'video/webm',
];

function isValidCoordinatePair(latitude, longitude) {
  if (latitude === null || longitude === null || latitude === '' || longitude === '') {
    return false;
  }
  const latNum = Number(latitude);
  const lngNum = Number(longitude);
  return (
    Number.isFinite(latNum) &&
    Number.isFinite(lngNum) &&
    latNum >= -90 &&
    latNum <= 90 &&
    lngNum >= -180 &&
    lngNum <= 180
  );
}

function ComplaintForm() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState('');

  // Step 1: Crime Info
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [description, setDescription] = useState('');
  const [incidentDate, setIncidentDate] = useState('');

  // Step 2: Mandatory GPS Location + Address Context
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [gpsError, setGpsError] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);

  // Step 3: Evidence
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  // Step 4: Submission & Confirmation
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const hasValidCoords = isValidCoordinatePair(lat, lng);

  const validateStep = (stepIndex) => {
    setError('');
    if (stepIndex === 0) {
      if (title.trim().length < 3) {
        setError('Please enter a crime title (at least 3 characters).');
        return false;
      }
      if (description.trim().length < 10) {
        setError('Please provide a detailed description (at least 10 characters).');
        return false;
      }
    }
    if (stepIndex === 1) {
      if (location.trim().length < 3) {
        setError('Please enter the incident address or landmark.');
        return false;
      }
      if (!hasValidCoords) {
        setError('Verified GPS location is mandatory. Please capture your GPS location before continuing.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setError('');
    setActiveStep((prev) => prev - 1);
  };

  const captureGpsLocation = () => {
    setError('');
    setGpsError('');

    if (typeof window !== 'undefined' && !window.isSecureContext && window.location.hostname !== 'localhost') {
      setLat(null);
      setLng(null);
      setAccuracy(null);
      setGpsError('Browser GPS access requires a secure HTTPS connection (or localhost). Please open this portal over HTTPS.');
      return;
    }

    if (!navigator.geolocation) {
      setLat(null);
      setLng(null);
      setAccuracy(null);
      setGpsError('Geolocation is not supported by your browser. Please use a modern browser with location services enabled.');
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLat = position.coords?.latitude;
        const nextLng = position.coords?.longitude;
        const nextAccuracy = position.coords?.accuracy;

        if (!isValidCoordinatePair(nextLat, nextLng)) {
          setLat(null);
          setLng(null);
          setAccuracy(null);
          setGpsError('Received invalid GPS coordinates from your device. Please retry capturing your location.');
          setGpsLoading(false);
          return;
        }

        setLat(Number(Number(nextLat).toFixed(6)));
        setLng(Number(Number(nextLng).toFixed(6)));
        setAccuracy(Number.isFinite(nextAccuracy) ? Math.round(nextAccuracy) : null);
        setGpsLoading(false);
      },
      (geoErr) => {
        setLat(null);
        setLng(null);
        setAccuracy(null);
        setGpsLoading(false);

        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setGpsError(
            'Location permission was denied. Precise GPS location is mandatory to submit a complaint. Please allow location access in your browser site settings (click the lock/settings icon in the address bar) and click Retry Location.'
          );
        } else if (geoErr.code === geoErr.POSITION_UNAVAILABLE) {
          setGpsError(
            'Location information is currently unavailable. Please enable GPS / Location Services on your device settings (Windows/macOS/Android/iOS) and click Retry Location.'
          );
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setGpsError(
            'Location request timed out. Please ensure your device has a clear GPS/network signal and click Retry Location.'
          );
        } else {
          setGpsError('Unable to retrieve your GPS location. Please enable location services and click Retry Location.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported file format. Allowed: JPG, PNG, WEBP, PDF, MP4, MOV, WEBM.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('File size exceeds 10 MB limit.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setEvidenceFile(file);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }
  };

  const handleRemoveFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setEvidenceFile(null);
    setPreviewUrl('');
  };

  const handleSubmit = async () => {
    if (submitting || !user) return;

    if (!hasValidCoords) {
      setError('Verified GPS location is mandatory. Please go back to Step 2 and capture your GPS location.');
      return;
    }

    setError('');
    setSubmitting(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('description', description.trim());
      formData.append('location', location.trim());
      if (city.trim()) formData.append('city', city.trim());
      if (stateName.trim()) formData.append('state', stateName.trim());
      if (incidentDate) formData.append('incident_date', incidentDate);
      formData.append('latitude', String(lat));
      formData.append('longitude', String(lng));
      if (evidenceFile) {
        formData.append('evidence', evidenceFile);
      }

      const response = await complaintsApi.submit(formData, (progressEvent) => {
        if (progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(pct);
        }
      });

      setSubmittedRecord(response);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Card sx={{ textAlign: 'center', p: { xs: 3, sm: 5 } }}>
          <CheckCircleOutline sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Complaint Submitted
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Your report and verified GPS location have been securely recorded. Save your reference ID below to track progress.
          </Typography>

          <Box
            sx={{
              p: 2.5,
              bgcolor: '#F8FAFC',
              borderRadius: 2,
              border: '1px solid #CBD5E1',
              mb: 3,
              textAlign: 'left',
            }}
          >
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Reference ID:</Typography>
                <Typography variant="body2" fontWeight={800} color="primary">
                  {submittedRecord.reference_id || `#${submittedRecord.complaint_id}`}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Status:</Typography>
                <Chip label="Pending" size="small" color="warning" />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Verified GPS:</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {lat}, {lng}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Submitted:</Typography>
                <Typography variant="body2">{new Date().toLocaleString()}</Typography>
              </Box>
            </Stack>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {submittedRecord.notification?.sent
              ? 'Next steps: Police/Admin personnel have been notified via email and will review your report shortly.'
              : 'Next steps: Your report is saved in the portal and will be reviewed by an authorized officer.'}
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button variant="contained" component={RouterLink} to="/track">
              Track My Complaints
            </Button>
            <Button variant="outlined" onClick={() => navigate('/')}>
              Return Home
            </Button>
          </Stack>
        </Card>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            File a Crime Report
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Complete all steps below. Verified GPS location is mandatory for every complaint submission.
          </Typography>

          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Step 1: Crime Information */}
          {activeStep === 0 && (
            <Stack spacing={2.5}>
              <TextField
                label="Crime Title / Subject"
                placeholder="e.g., Unauthorized UPI Transaction or Stolen Vehicle"
                fullWidth
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    label="Crime Category"
                    fullWidth
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CRIME_CATEGORIES.map((cat) => (
                      <MenuItem key={cat} value={cat}>
                        {cat}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Incident Date & Time (Optional)"
                    type="datetime-local"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                  />
                </Grid>
              </Grid>
              <TextField
                label="Detailed Incident Description"
                placeholder="Describe what happened, when it occurred, and any identifying details..."
                fullWidth
                required
                multiline
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                helperText={`${description.length} characters (minimum 10)`}
              />
            </Stack>
          )}

          {/* Step 2: Mandatory GPS Location Verification */}
          {activeStep === 1 && (
            <Stack spacing={2.5}>
              {/* Professional Mandatory GPS Verification Card */}
              <Box
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  borderRadius: 2.5,
                  border: hasValidCoords
                    ? '1.5px solid #22C55E'
                    : gpsError
                    ? '1.5px solid #EF4444'
                    : '1.5px solid #CBD5E1',
                  bgcolor: hasValidCoords ? '#F0FDF4' : gpsError ? '#FEF2F2' : '#F8FAFC',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <MyLocation color={hasValidCoords ? 'success' : gpsError ? 'error' : 'primary'} />
                    <Typography variant="h6" fontWeight={700}>
                      Verify Incident Location
                    </Typography>
                  </Box>
                  {hasValidCoords && (
                    <Chip
                      icon={<VerifiedUser sx={{ fontSize: 16 }} />}
                      label="Location Verified"
                      color="success"
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  )}
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.6 }}>
                  Precise GPS location is required to submit your complaint. Please allow location access when your browser asks for permission.
                </Typography>

                {!hasValidCoords ? (
                  <Button
                    variant="contained"
                    color={gpsError ? 'error' : 'primary'}
                    startIcon={gpsLoading ? <CircularProgress size={18} color="inherit" /> : <MyLocation />}
                    onClick={captureGpsLocation}
                    disabled={gpsLoading}
                  >
                    {gpsLoading
                      ? 'Fetching GPS Location...'
                      : gpsError
                      ? 'Retry Location'
                      : 'Capture GPS Location (Required)'}
                  </Button>
                ) : (
                  <Stack spacing={2}>
                    <Alert severity="success" icon={<CheckCircleOutline />}>
                      Location captured successfully. You may proceed once you add a brief address or landmark below.
                    </Alert>

                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Box sx={{ p: 1.5, bgcolor: '#FFFFFF', borderRadius: 2, border: '1px solid #BBF7D0' }}>
                          <Typography variant="caption" color="text.secondary" fontWeight={700}>
                            LATITUDE
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>
                            {lat}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Box sx={{ p: 1.5, bgcolor: '#FFFFFF', borderRadius: 2, border: '1px solid #BBF7D0' }}>
                          <Typography variant="caption" color="text.secondary" fontWeight={700}>
                            LONGITUDE
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>
                            {lng}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Box sx={{ p: 1.5, bgcolor: '#FFFFFF', borderRadius: 2, border: '1px solid #BBF7D0' }}>
                          <Typography variant="caption" color="text.secondary" fontWeight={700}>
                            ACCURACY
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>
                            {accuracy !== null ? `±${accuracy} m` : 'Unavailable'}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                      <Button
                        variant="outlined"
                        color="primary"
                        startIcon={gpsLoading ? <CircularProgress size={16} color="inherit" /> : <Refresh />}
                        onClick={captureGpsLocation}
                        disabled={gpsLoading}
                      >
                        {gpsLoading ? 'Refreshing...' : 'Refresh Location'}
                      </Button>
                      <Button
                        variant="outlined"
                        color="secondary"
                        endIcon={<OpenInNew fontSize="small" />}
                        href={`https://www.google.com/maps?q=${lat},${lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Preview on Map
                      </Button>
                    </Stack>
                  </Stack>
                )}

                {gpsError && (
                  <Alert severity="error" icon={<ErrorOutline />} sx={{ mt: 2 }}>
                    {gpsError}
                  </Alert>
                )}
              </Box>

              <TextField
                label="Incident Address / Landmark"
                placeholder="e.g., Near Central Bus Stand, Main Road"
                fullWidth
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                helperText="Add a brief address or landmark to help officers identify the exact spot."
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="City / District (Optional)"
                    fullWidth
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="State (Optional)"
                    fullWidth
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                  />
                </Grid>
              </Grid>
            </Stack>
          )}

          {/* Step 3: Evidence */}
          {activeStep === 2 && (
            <Stack spacing={2.5}>
              <Box
                sx={{
                  border: '2px dashed #CBD5E1',
                  borderRadius: 2,
                  p: 4,
                  textAlign: 'center',
                  bgcolor: '#F8FAFC',
                }}
              >
                <UploadFile sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                  Upload Supporting Evidence (Optional)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Accepted formats: JPG, PNG, WEBP, PDF, MP4, MOV, WEBM (Max 10 MB)
                </Typography>
                <Button variant="contained" component="label">
                  Choose File
                  <input
                    type="file"
                    hidden
                    onChange={handleFileChange}
                    accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4,.mov,.webm"
                  />
                </Button>
              </Box>

              {evidenceFile && (
                <Box sx={{ p: 2, border: '1px solid #E2E8F0', borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="body2" fontWeight={700}>
                        {evidenceFile.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {(evidenceFile.size / (1024 * 1024)).toFixed(2)} MB
                      </Typography>
                    </Box>
                    <IconButton aria-label="Remove file" color="error" onClick={handleRemoveFile}>
                      <DeleteOutline />
                    </IconButton>
                  </Box>
                  {previewUrl && (
                    <Box sx={{ mt: 2 }}>
                      <img
                        src={previewUrl}
                        alt="Evidence preview"
                        style={{ maxWidth: '100%', maxHeight: 240, borderRadius: 8 }}
                      />
                    </Box>
                  )}
                </Box>
              )}
            </Stack>
          )}

          {/* Step 4: Review & Submit */}
          {activeStep === 3 && (
            <Stack spacing={2.5}>
              <Box sx={{ p: 2.5, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    1. Crime Information
                  </Typography>
                  <Button size="small" startIcon={<Edit />} onClick={() => setActiveStep(0)}>
                    Edit
                  </Button>
                </Box>
                <Typography variant="body2"><strong>Title:</strong> {title}</Typography>
                <Typography variant="body2"><strong>Category:</strong> {category}</Typography>
                {incidentDate && (
                  <Typography variant="body2">
                    <strong>Incident Date:</strong> {new Date(incidentDate).toLocaleString()}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                  <strong>Description:</strong> {description}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    2. Verified Incident Location
                  </Typography>
                  <Button size="small" startIcon={<Edit />} onClick={() => setActiveStep(1)}>
                    Edit
                  </Button>
                </Box>
                <Typography variant="body2">
                  <LocationOn sx={{ fontSize: 16, verticalAlign: 'middle', mr: 0.5 }} />
                  {location}
                  {city ? `, ${city}` : ''}
                  {stateName ? `, ${stateName}` : ''}
                </Typography>
                <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                  {hasValidCoords ? (
                    <>
                      <Chip
                        icon={<VerifiedUser sx={{ fontSize: 14 }} />}
                        label={`GPS Verified: ${lat}, ${lng}${accuracy !== null ? ` (±${accuracy} m)` : ''}`}
                        color="success"
                        size="small"
                      />
                    </>
                  ) : (
                    <Chip label="GPS Location Missing" color="error" size="small" />
                  )}
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    3. Evidence
                  </Typography>
                  <Button size="small" startIcon={<Edit />} onClick={() => setActiveStep(2)}>
                    Edit
                  </Button>
                </Box>
                <Typography variant="body2">
                  {evidenceFile ? `${evidenceFile.name} (${(evidenceFile.size / (1024 * 1024)).toFixed(2)} MB)` : 'No file attached'}
                </Typography>
              </Box>

              {submitting && (
                <Box>
                  <LinearProgress
                    variant={uploadProgress > 0 ? 'determinate' : 'indeterminate'}
                    value={uploadProgress}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    Submitting report{uploadProgress > 0 ? ` (${uploadProgress}%)` : '...'}
                  </Typography>
                </Box>
              )}
            </Stack>
          )}

          {/* Stepper Navigation */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              disabled={activeStep === 0 || submitting}
              onClick={handleBack}
              startIcon={<ArrowBack />}
              variant="outlined"
            >
              Back
            </Button>

            {activeStep < STEPS.length - 1 ? (
              <Button
                onClick={handleNext}
                endIcon={<ArrowForward />}
                variant="contained"
                disabled={activeStep === 1 && !hasValidCoords}
              >
                {activeStep === 1 && !hasValidCoords ? 'Verify GPS to Continue' : 'Continue'}
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                endIcon={<Send />}
                variant="contained"
                color="secondary"
                disabled={submitting || !hasValidCoords}
              >
                {submitting ? 'Submitting...' : !hasValidCoords ? 'GPS Required to Submit' : 'Submit Complaint'}
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}

export default ComplaintForm;
