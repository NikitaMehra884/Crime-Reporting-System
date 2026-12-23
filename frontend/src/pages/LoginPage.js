import React, { useState, useContext } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Box,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Grid,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  LockOutlined,
  Shield,
  VerifiedUser,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both your username/email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
      <Card sx={{ overflow: 'hidden' }}>
        <Grid container>
          {/* Left Info Panel */}
          <Grid
            size={{ xs: 12, md: 5 }}
            sx={{
              background: 'linear-gradient(160deg, #0F172A 0%, #1E3A8A 100%)',
              color: '#FFFFFF',
              p: 4,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <Shield sx={{ color: '#EF4444', fontSize: 28 }} />
                <Typography variant="h6" fontWeight={800}>
                  CivicShield CRS
                </Typography>
              </Box>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                Secure Portal Sign In
              </Typography>
              <Typography variant="body2" sx={{ color: '#CBD5E1', lineHeight: 1.7 }}>
                Access your citizen complaint history, file new incident reports, or manage authorized case investigations.
              </Typography>
            </Box>

            <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid rgba(255,255,255,0.15)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#93C5FD' }}>
                <VerifiedUser fontSize="small" />
                <Typography variant="caption" fontWeight={600}>
                  Protected by JWT & Role-Based Access Control
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* Right Form Panel */}
          <Grid size={{ xs: 12, md: 7 }}>
            <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <LockOutlined color="primary" />
                <Typography component="h1" variant="h4" fontWeight={700}>
                  Sign In
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Enter your registered username or email address.
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2.5 }}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <TextField
                  label="Username or Email"
                  fullWidth
                  required
                  autoComplete="username"
                  margin="normal"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                />

                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  autoComplete="current-password"
                  margin="normal"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  disabled={loading}
                  sx={{ mt: 3, mb: 2, py: 1.4 }}
                >
                  {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
                </Button>

                <Box sx={{ textAlign: 'center', mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Don&apos;t have an account?{' '}
                    <Link component={RouterLink} to="/register" fontWeight={600}>
                      Create Citizen Account
                    </Link>
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Grid>
        </Grid>
      </Card>
    </Container>
  );
}

export default LoginPage;
