import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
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
  LinearProgress,
  Tooltip,
} from '@mui/material';

import { useAuth } from '@/context/AuthContext';
import styles from './RegisterPage.module.css';

function passwordStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8)                     score++;
  if (/[A-Z]/.test(pw))                   score++;
  if (/[0-9]/.test(pw))                   score++;
  if (/[^A-Za-z0-9]/.test(pw))            score++;
  return score;
}

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = ['', '#ef4444', '#f97316', '#22c55e', '#16a34a'];

function validateFields({ userName, email, password, confirmPassword }) {
  const errors = {};

  if (!userName.trim()) {
    errors.userName = 'Username is required.';
  } else if (userName.trim().length < 3) {
    errors.userName = 'Username must be at least 3 characters.';
  } else if (!/^[A-Za-z0-9_.-]+$/.test(userName.trim())) {
    errors.userName = 'Username may only contain letters, numbers, _ . -';
  }

  if (!email) {
    errors.email = 'Email is required.';
  } else if (!/\S+@\S+\.\S+/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [userName,        setUserName]        = useState('');
  const [email,           setEmail]           = useState('');
  const [password,        setPassword]        = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword,    setShowPassword]    = useState(false);
  const [showConfirm,     setShowConfirm]     = useState(false);

  const [fieldErrors,  setFieldErrors]  = useState({});
  const [serverError,  setServerError]  = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pwScore  = passwordStrength(password);
  const pwLabel  = STRENGTH_LABELS[pwScore];
  const pwColor  = STRENGTH_COLORS[pwScore];

  const clearFieldError = (field) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const errors = validateFields({ userName, email, password, confirmPassword });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await register({ userName: userName.trim(), email, password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const status  = err?.response?.status;
      const body    = err?.response?.data;

      if (status === 409) {
        
        const msg = body?.message ?? body?.Message ?? '';
        if (/email/i.test(msg)) {
          setFieldErrors((p) => ({ ...p, email: msg }));
        } else if (/username/i.test(msg)) {
          setFieldErrors((p) => ({ ...p, userName: msg }));
        } else {
          setServerError(msg || 'Account already exists.');
        }
      } else if (status === 400) {
        
        const errorList = body?.errors ?? body?.Errors ?? [];
        if (Array.isArray(errorList) && errorList.length > 0) {
          setServerError(errorList.join(' '));
        } else {
          const msg = body?.message ?? body?.Message ?? '';
          setServerError(msg || 'Registration failed. Please check your details.');
        }
      } else if (!err?.response) {
        setServerError('Cannot reach the server. Check your connection and try again.');
      } else {
        setServerError('Something went wrong. Please try again later.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box className={styles.root}>
      <Box className={styles.column}>

        <Box className={styles.brand}>
          <Box className={styles.brandIcon} aria-hidden="true">
            <span
              className="material-symbols-outlined"
              style={{ color: '#fff', fontSize: 32 }}
            >
              school
            </span>
          </Box>

          <Typography
            variant="h5"
            component="h1"
            sx={{ color: 'text.primary', fontWeight: 700, letterSpacing: '-0.01em' }}
          >
            EduTrack Pro
          </Typography>


        </Box>

        <Card className={styles.card} elevation={0}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>

            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                Create Your Account
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                Sign up to start tracking your attendance.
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
              aria-label="Create account form"
            >

              <TextField
                id="register-username"
                label="Username"
                type="text"
                autoComplete="username"
                value={userName}
                onChange={(e) => { setUserName(e.target.value); clearFieldError('userName'); }}
                error={Boolean(fieldErrors.userName)}
                helperText={fieldErrors.userName}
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
                          person
                        </span>
                      </InputAdornment>
                    ),
                  },
                }}
                placeholder="john_doe"
                sx={{ mb: 2.5 }}
              />

              <TextField
                id="register-email"
                label="Email Address"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearFieldError('email'); }}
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
                id="register-password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearFieldError('password'); }}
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
                sx={{ mb: password ? 1 : 2.5 }}
              />

              {password && (
                <Box sx={{ mb: 2.5 }}>
                  <Tooltip
                    title={`Password strength: ${pwLabel}`}
                    placement="top"
                    arrow
                  >
                    <LinearProgress
                      variant="determinate"
                      value={(pwScore / 4) * 100}
                      className={styles.strengthBar}
                      sx={{
                        height: 4,
                        borderRadius: 999,
                        backgroundColor: '#e2e8f0',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: pwColor,
                          borderRadius: 999,
                          transition: 'width 300ms ease, background-color 300ms ease',
                        },
                      }}
                      aria-label={`Password strength: ${pwLabel}`}
                    />
                  </Tooltip>
                  <Typography
                    variant="caption"
                    sx={{ color: pwColor, fontWeight: 500, display: 'block', mt: 0.5 }}
                  >
                    {pwLabel && `Password strength: ${pwLabel}`}
                  </Typography>
                </Box>
              )}

              <TextField
                id="register-confirm-password"
                label="Confirm Password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); clearFieldError('confirmPassword'); }}
                error={Boolean(fieldErrors.confirmPassword)}
                helperText={fieldErrors.confirmPassword}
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
                          lock_reset
                        </span>
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowConfirm((p) => !p)}
                          edge="end"
                          aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                          size="small"
                          disabled={isSubmitting}
                        >
                          <span
                            className="material-symbols-outlined"
                            style={{ fontSize: 20, color: '#75777d' }}
                            aria-hidden="true"
                          >
                            {showConfirm ? 'visibility_off' : 'visibility'}
                          </span>
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                placeholder="••••••••"
                sx={{ mb: 3 }}
              />

              <Button
                id="register-submit-btn"
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                disabled={isSubmitting}
                className={styles.submitBtn}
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
                  py: 1.5,
                  boxShadow: '0 4px 16px rgba(21,101,192,0.30)',
                  '&:hover': {
                    boxShadow: '0 6px 20px rgba(21,101,192,0.38)',
                  },
                }}
                aria-busy={isSubmitting}
              >
                {isSubmitting ? 'Creating account…' : 'Create Account'}
              </Button>
            </Box>

            <Divider sx={{ mt: 4, mb: 3 }} />

            <Typography variant="body2" align="center" sx={{ color: 'text.secondary' }}>
              Already have an account?{' '}
              <Link
                component={RouterLink}
                to="/login"
                sx={{ fontWeight: 600, color: 'primary.main' }}
              >
                Sign In
              </Link>
            </Typography>

          </CardContent>
        </Card>



      </Box>
    </Box>
  );
}

export default RegisterPage;
