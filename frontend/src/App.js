import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { AuthContext } from './context/AuthContext';

import Navbar from './components/Navbar';
import AlertSlider from './components/AlertSlider';
import BottomHelpline from './components/BottomHelpline';
import Footer from './components/Footer';
import ComplaintForm from './components/ComplaintForm';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CitizenComplaintsPage from './pages/CitizenComplaintsPage';
import DashboardPage from './pages/DashboardPage';
import CitizenServices from './pages/CitizenServices';
import CyberCrimeInfo from './pages/CyberCrimeInfo';
import LawInfo from './pages/LawInfo';
import PolicyPage from './pages/PolicyPage';
import NotFoundPage from './pages/NotFoundPage';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, authLoading } = useContext(AuthContext);

  if (authLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function HomeRouter() {
  const { user, authLoading } = useContext(AuthContext);

  if (authLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) return <LandingPage />;
  if (user.role === 'citizen') return <CitizenComplaintsPage />;
  return <DashboardPage />;
}

function App() {
  const { user } = useContext(AuthContext);

  return (
    <BrowserRouter>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          bgcolor: 'background.default',
        }}
      >
        <Navbar />
        <AlertSlider />

        <Box component="main" sx={{ flexGrow: 1 }}>
          <Routes>
            <Route path="/" element={<HomeRouter />} />
            <Route path="/citizen-services" element={<CitizenServices />} />
            <Route path="/cyber-crime" element={<CyberCrimeInfo />} />
            <Route path="/law-rti" element={<LawInfo />} />

            <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
            <Route path="/terms" element={<PolicyPage type="terms" />} />
            <Route path="/accessibility" element={<PolicyPage type="accessibility" />} />

            <Route
              path="/login"
              element={!user ? <LoginPage /> : <Navigate to="/" replace />}
            />
            <Route
              path="/register"
              element={!user ? <RegisterPage /> : <Navigate to="/" replace />}
            />

            <Route
              path="/new-complaint"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <ComplaintForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/track"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenComplaintsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['police', 'admin']}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Box>

        <BottomHelpline />
        <Footer />
      </Box>
    </BrowserRouter>
  );
}

export default App;
