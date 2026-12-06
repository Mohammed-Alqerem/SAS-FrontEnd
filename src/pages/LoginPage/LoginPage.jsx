import { useState } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { getRoleDashboard } from '@/routes/roleHelpers';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  CircularProgress,
  Divider,
  InputAdornment,
  IconButton,
  Chip,
} from '@mui/material';

import { useAuth } from '@/context/AuthContext';
import styles from './LoginPage.module.css';

const isDevelopmentEnvironment = import.meta.env.VITE_APP_ENV === 'development';

function validateFields({ email, password }) {
  const errors = {};
  if (!email)                        errors.email    = 'Email is required.';
  else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Enter a valid email address.';
  if (!password)                     errors.password = 'Password is required.';
  else if (password.length < 6)      errors.password = 'Password must be at least 6 characters.';
  return errors;
}

function SeedCredentialEntry({ role, email, password, onSelect }) {
  return (
    <Box
      className={styles.seedEntry}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(email, password)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(email, password);
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="caption" sx={{ fontWeight: 600, color: '#6b7280', width: 65 }}>Role:</Typography>
        <Chip label={role} size="small" sx={{ bgcolor: '#dbeafe', color: '#1e40af', height: 20, fontSize: '0.7rem', fontWeight: 600 }} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Typography variant="caption" sx={{ fontWeight: 600, color: '#6b7280', width: 65, mt: 0.2 }}>Email:</Typography>
        <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#374151', wordBreak: 'break-all' }}>
          {email}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="caption" sx={{ fontWeight: 600, color: '#6b7280', width: 65 }}>Password:</Typography>
        <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#374151' }}>
          {password}
        </Typography>
      </Box>
    </Box>
  );
}

function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors,  setFieldErrors]  = useState({});
  const [serverError,  setServerError]  = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSeedClick = (seedEmail, seedPassword) => {
    setEmail(seedEmail);
    setPassword(seedPassword);
    setFieldErrors({});
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const errors = validateFields({ email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const data = await login({ email, password });
      const dest = location.state?.from?.pathname ?? getRoleDashboard(data.roles);
      navigate(dest, { replace: true });
    } catch (err) {
      const status  = err?.response?.status;
      const message = err?.response?.data?.message ?? err?.response?.data ?? '';

      if (status === 401 || status === 403) {
        setServerError('Invalid email or password. Please try again.');
      } else if (status === 429) {
        setServerError('Too many attempts. Please wait a moment and try again.');
      } else if (!err?.response) {
        setServerError('Cannot reach the server. Check your connection and try again.');
      } else {
        setServerError(
          typeof message === 'string' && message
            ? message
            : 'Something went wrong. Please try again later.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box className={styles.root}>
      <Box className={styles.blobTopRight} aria-hidden="true" />
      <Box className={styles.blobBottomLeft} aria-hidden="true" />
      <Box className={styles.blobGlow} aria-hidden="true" />

      <Box className={styles.leftPanel}>
        <Box className={styles.leftPanelContent}>
          <Box className={styles.brandRow}>
            <Box className={styles.brandIconWrap}>
              <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 24 }}>
                school
              </span>
            </Box>
            <Typography variant="h6" component="span" className={styles.brandName}>
              EduTrack Pro
            </Typography>
          </Box>

          <Typography component="h1" className={styles.heroTitle}>
            Welcome to your
            <span className={styles.heroTitleAccent}>Attendance Portal</span>
          </Typography>

          <Typography className={styles.heroSubtitle}>
            Track attendance, manage your courses, and stay on top of your
            academic progress, all from one connected platform.
          </Typography>

          <Box className={styles.featureRow}>
            <Box className={styles.featureItem}>
              <Box className={styles.featureIconWrap}>
                <span className="material-symbols-outlined">bolt</span>
              </Box>
              <Box>
                <Typography variant="body2" className={styles.featureLabel}>Real-Time</Typography>
                <Typography className={styles.featureSubLabel}>Attendance sync</Typography>
              </Box>
            </Box>
            <Box className={styles.featureItem}>
              <Box className={styles.featureIconWrap}>
                <span className="material-symbols-outlined">shield_lock</span>
              </Box>
              <Box>
                <Typography variant="body2" className={styles.featureLabel}>Role-Based</Typography>
                <Typography className={styles.featureSubLabel}>Secure access</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box className={styles.rightPanel}>
        <Box className={styles.formColumn}>
          <Card className={styles.card} elevation={0}>
            <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>

              <Box className={styles.cardIconWrap}>
                <span className="material-symbols-outlined" style={{ color: '#137fec', fontSize: 26 }}>
                  lock
                </span>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="h5" component="h2" sx={{ fontWeight: 800, letterSpacing: '-0.01em' }}>
                  Welcome Back
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  Sign in to access your dashboard.
                </Typography>
              </Box>

              {serverError && (
                <Alert severity="error" sx={{ mb: 3 }} role="alert">
                  {serverError}
                </Alert>
              )}

              <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
                aria-label="Sign-in form"
              >

                <TextField
                  id="login-email"
                  label="Email Address"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                  }}
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email}
                  required
                  fullWidth
                  disabled={isSubmitting}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <span
                            className={`material-symbols-outlined ${styles.inputIcon}`}
                            aria-hidden="true"
                          >
                            mail
                          </span>
                        </InputAdornment>
                      ),
                    },
                  }}
                  placeholder="student@university.edu"
                  sx={{ mb: 2.5 }}
                />

                <TextField
                  id="login-password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                  }}
                  error={Boolean(fieldErrors.password)}
                  helperText={fieldErrors.password}
                  required
                  fullWidth
                  disabled={isSubmitting}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <span
                            className={`material-symbols-outlined ${styles.inputIcon}`}
                            aria-hidden="true"
                          >
                            lock
                          </span>
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword((p) => !p)}
                            edge="end"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            size="small"
                            disabled={isSubmitting}
                          >
                            <span
                              className="material-symbols-outlined"
                              style={{ fontSize: 20, color: '#75777d' }}
                              aria-hidden="true"
                            >
                              {showPassword ? 'visibility_off' : 'visibility'}
                            </span>
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  placeholder="••••••••"
                  sx={{ mb: 1 }}
                />

                <Button
                  id="login-submit-btn"
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  disabled={isSubmitting}
                  className={`${styles.submitBtn}`}
                  endIcon={
                    isSubmitting ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <span
                        className={`material-symbols-outlined ${styles.submitArrow}`}
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    )
                  }
                  sx={{
                    mt: 2.5,
                    py: 1.5,
                    boxShadow: '0 8px 20px rgba(21,101,192,0.32)',
                    '&:hover': {
                      boxShadow: '0 10px 24px rgba(21,101,192,0.4)',
                    },
                  }}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? 'Signing in…' : 'Sign In'}
                </Button>
              </Box>

              <Divider sx={{ mt: 4, mb: 3 }} />

              <Typography variant="body2" align="center" sx={{ color: 'text.secondary' }}>
                Don&apos;t have an account yet?{' '}
                <Link
                  component={RouterLink}
                  to="/register"
                  sx={{ fontWeight: 600, color: 'primary.main' }}
                >
                  Create Account
                </Link>
              </Typography>

            </CardContent>
          </Card>

          {isDevelopmentEnvironment ? (
            <Box className={styles.seedBox}>
              <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#1d4ed8', mb: 1.5, fontWeight: 600 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>info</span>
                Seed Credentials
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, bgcolor: '#fff', borderRadius: 1.5, p: 1, border: '1px solid #e5e7eb' }}>
                <SeedCredentialEntry
                  role="Teacher"
                  email="teacher@SmartAttendanceSystem.com"
                  password="Teacher@123"
                  onSelect={handleSeedClick}
                />
                <Divider />
                <SeedCredentialEntry
                  role="Student"
                  email="student@SmartAttendanceSystem.com"
                  password="Student@123"
                  onSelect={handleSeedClick}
                />
              </Box>
            </Box>
          ) : null}
        </Box>
      </Box>
    </Box>
  );
}

export default LoginPage;
