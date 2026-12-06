import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import PlayCircleRoundedIcon from '@mui/icons-material/PlayCircleRounded';
import StopCircleRoundedIcon from '@mui/icons-material/StopCircleRounded';
import { teacherAttendanceStyles } from './TeacherAttendance.styles';

function useCountdown(expiresInSeconds) {
  const [secondsRemaining, setSecondsRemaining] = useState(expiresInSeconds ?? 0);
  const [trackedExpiresInSeconds, setTrackedExpiresInSeconds] = useState(expiresInSeconds);

  if (expiresInSeconds !== trackedExpiresInSeconds) {
    setTrackedExpiresInSeconds(expiresInSeconds);
    setSecondsRemaining(expiresInSeconds ?? 0);
  }

  useEffect(() => {
    if (!expiresInSeconds) {
      return undefined;
    }

    const intervalId = setInterval(() => {
      setSecondsRemaining((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [expiresInSeconds]);

  return secondsRemaining;
}

export function LiveSessionPanel({
  activeSession,
  qr,
  isStarting,
  isEnding,
  isLocating,
  sessionErrorMessage,
  geofenceRequired,
  onGeofenceRequiredChange,
  onStart,
  onEnd,
}) {
  const secondsRemaining = useCountdown(qr?.expiresInSeconds);

  if (!activeSession) {
    return (
      <Card elevation={0} sx={teacherAttendanceStyles.sessionCard}>
        <Box>
          <Typography variant="subtitle1" fontWeight={800}>Live QR session</Typography>
          <Typography variant="body2" color="text.secondary">
            Students verify their face, then scan a QR code that refreshes every 30 seconds.
          </Typography>
        </Box>

        {sessionErrorMessage ? <Alert severity="error">{sessionErrorMessage}</Alert> : null}

        <FormControlLabel
          control={(
            <Switch
              checked={geofenceRequired}
              onChange={(event) => onGeofenceRequiredChange(event.target.checked)}
            />
          )}
          label="Require students to be near me (location check)"
        />

        <Button
          variant="contained"
          size="large"
          startIcon={isStarting || isLocating
            ? <CircularProgress size={18} color="inherit" />
            : <PlayCircleRoundedIcon />}
          disabled={isStarting || isLocating}
          onClick={onStart}
          sx={{ alignSelf: 'flex-start', minHeight: 44 }}
        >
          {isLocating ? 'Getting your location…' : isStarting ? 'Starting…' : 'Start session'}
        </Button>
      </Card>
    );
  }

  return (
    <Card elevation={0} sx={teacherAttendanceStyles.sessionCard}>
      {sessionErrorMessage ? <Alert severity="error">{sessionErrorMessage}</Alert> : null}

      <Box sx={teacherAttendanceStyles.qrDisplay}>
        {qr ? (
          <>
            <Box
              component="img"
              src={qr.imageDataUri}
              alt="Attendance QR code"
              sx={teacherAttendanceStyles.qrImage}
            />
            <Typography variant="body2" color="text.secondary">
              Refreshes automatically — next code in {secondsRemaining}s
            </Typography>
          </>
        ) : (
          <CircularProgress aria-label="Loading QR code" />
        )}
      </Box>

      <Button
        variant="outlined"
        color="error"
        size="large"
        startIcon={isEnding ? <CircularProgress size={18} color="inherit" /> : <StopCircleRoundedIcon />}
        disabled={isEnding}
        onClick={onEnd}
        sx={{ alignSelf: 'flex-start', minHeight: 44 }}
      >
        {isEnding ? 'Ending…' : 'End session'}
      </Button>
    </Card>
  );
}
