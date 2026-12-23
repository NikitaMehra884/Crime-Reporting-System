import React, { useContext, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  Container,
} from '@mui/material';
import {
  Shield,
  Menu as MenuIcon,
  Close,
  Home,
  SupportAgent,
  Security,
  Gavel,
  ReportProblem,
  TrackChanges,
  Dashboard,
  Login,
  PersonAdd,
  Logout,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navItems = [
    { label: 'Home', to: '/', icon: <Home fontSize="small" /> },
    { label: 'Citizen Services', to: '/citizen-services', icon: <SupportAgent fontSize="small" /> },
    { label: 'Cyber Crime', to: '/cyber-crime', icon: <Security fontSize="small" /> },
    { label: 'Law & RTI', to: '/law-rti', icon: <Gavel fontSize="small" /> },
  ];

  if (user && user.role === 'citizen') {
    navItems.push(
      { label: 'Report Crime', to: '/new-complaint', icon: <ReportProblem fontSize="small" /> },
      { label: 'Track Complaints', to: '/track', icon: <TrackChanges fontSize="small" /> }
    );
  }

  if (user && (user.role === 'police' || user.role === 'admin')) {
    navItems.push({ label: 'Case Dashboard', to: '/', icon: <Dashboard fontSize="small" /> });
  }

  const isActive = (path) => location.pathname === path;

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#0F172A', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, gap: 1 }}>
          {/* Brand */}
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              textDecoration: 'none',
              color: '#FFFFFF',
              mr: { md: 3 },
              flexGrow: { xs: 1, lg: 0 },
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(220, 38, 38, 0.35)',
              }}
            >
              <Shield sx={{ color: '#FFFFFF', fontSize: 24 }} />
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.01em' }}>
                CivicShield CRS
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8', display: { xs: 'none', sm: 'block' } }}>
                Citizen Safety & Reporting Portal
              </Typography>
            </Box>
          </Box>

          {/* Desktop Navigation */}
          <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 0.5, flexGrow: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.label}
                component={RouterLink}
                to={item.to}
                color="inherit"
                sx={{
                  px: 1.5,
                  py: 0.85,
                  fontSize: '0.875rem',
                  color: isActive(item.to) ? '#FFFFFF' : '#CBD5E1',
                  bgcolor: isActive(item.to) ? 'rgba(255,255,255,0.12)' : 'transparent',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', color: '#FFFFFF' },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          {/* Desktop Auth Controls */}
          <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 1.5 }}>
            {!user ? (
              <>
                <Button
                  component={RouterLink}
                  to="/login"
                  color="inherit"
                  startIcon={<Login />}
                  sx={{ color: '#E2E8F0', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' } }}
                >
                  Sign In
                </Button>
                <Button
                  component={RouterLink}
                  to="/register"
                  variant="contained"
                  color="secondary"
                  startIcon={<PersonAdd />}
                >
                  Register
                </Button>
              </>
            ) : (
              <>
                <Box sx={{ textAlign: 'right', mr: 0.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#F8FAFC', lineHeight: 1.2 }}>
                    {user.full_name || user.username}
                  </Typography>
                  <Chip
                    label={user.role.toUpperCase()}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      bgcolor: user.role === 'citizen' ? 'rgba(59,130,246,0.2)' : 'rgba(220,38,38,0.25)',
                      color: user.role === 'citizen' ? '#93C5FD' : '#FCA5A5',
                    }}
                  />
                </Box>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="small"
                  startIcon={<Logout />}
                  onClick={handleLogout}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.25)',
                    color: '#F8FAFC',
                    '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' },
                  }}
                >
                  Logout
                </Button>
              </>
            )}
          </Box>

          {/* Mobile Hamburger */}
          <IconButton
            color="inherit"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
            sx={{ display: { xs: 'inline-flex', lg: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </Container>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 290, bgcolor: '#0F172A', color: '#FFFFFF' } }}
      >
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="subtitle1" fontWeight={700}>
            CivicShield CRS
          </Typography>
          <IconButton color="inherit" aria-label="Close navigation menu" onClick={() => setMobileOpen(false)}>
            <Close />
          </IconButton>
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

        {user && (
          <Box sx={{ px: 2, py: 1.5, bgcolor: 'rgba(255,255,255,0.04)' }}>
            <Typography variant="body2" fontWeight={600}>
              {user.full_name || user.username}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
              Role: {user.role.toUpperCase()}
            </Typography>
          </Box>
        )}

        <List sx={{ flexGrow: 1 }}>
          {navItems.map((item) => (
            <ListItem key={item.label} disablePadding>
              <ListItemButton
                component={RouterLink}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                selected={isActive(item.to)}
                sx={{ '&.Mui-selected': { bgcolor: 'rgba(255,255,255,0.12)' } }}
              >
                <ListItemIcon sx={{ color: '#93C5FD', minWidth: 38 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {!user ? (
            <>
              <Button
                component={RouterLink}
                to="/login"
                variant="outlined"
                color="inherit"
                fullWidth
                startIcon={<Login />}
                onClick={() => setMobileOpen(false)}
              >
                Sign In
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                variant="contained"
                color="secondary"
                fullWidth
                startIcon={<PersonAdd />}
                onClick={() => setMobileOpen(false)}
              >
                Create Account
              </Button>
            </>
          ) : (
            <Button
              variant="outlined"
              color="inherit"
              fullWidth
              startIcon={<Logout />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          )}
        </Box>
      </Drawer>
    </AppBar>
  );
}

export default Navbar;
