import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import FaceRetouchingNaturalRoundedIcon from '@mui/icons-material/FaceRetouchingNaturalRounded';
import PortraitRoundedIcon from '@mui/icons-material/PortraitRounded';
import QrCodeScannerRoundedIcon from '@mui/icons-material/QrCodeScannerRounded';
import { Link as RouterLink } from 'react-router-dom';
import { CameraCapture } from '@/components/CameraCapture/CameraCapture';
import { QrScanner } from './QrScanner';
import { studentTakeAttendanceStyles } from './StudentTakeAttendance.styles';
import { TAKE_ATTENDANCE_STEP, useStudentTakeAttendance } from './useStudentTakeAttendance';

function formatSessionDate(isoDate) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${isoDate}T00:00:00`));
}

export default function StudentTakeAttendance() {
  const {
    step,
    checkErrorMessage,
    faceErrorMessage,
    isVerifyingFace,
    scanErrorMessage,
    isSubmittingScan,
    scanAttempt,
    scanResult,
    verifyFaceCapture,
    submitDecodedScan,
    retryScanning,
    startOver,
    retryEnrollmentCheck,
  } = useStudentTakeAttendance();

  return (
    <Box sx={studentTakeAttendanceStyles.root}>
      <Box>
        <Typography component="h1" variant="h5" sx={studentTakeAttendanceStyles.pageTitle}>
          Take Attendance
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Verify your identity, then scan the QR code your instructor is displaying.
        </Typography>
      </Box>

      {checkErrorMessage ? (
        <Alert
          severity="error"
          action={<Button color="inherit" onClick={retryEnrollmentCheck}>Try again</Button>}
        >
          {checkErrorMessage}
        </Alert>
      ) : null}

      {step === TAKE_ATTENDANCE_STEP.LOADING ? (
        <Box sx={studentTakeAttendanceStyles.loadingState}>
          <CircularProgress aria-label="Checking your enrollment status" />
        </Box>
      ) : null}

      {step === TAKE_ATTENDANCE_STEP.NOT_ENROLLED ? (
        <Card elevation={0} sx={studentTakeAttendanceStyles.stepCard}>
          <Box sx={studentTakeAttendanceStyles.promptState}>
            <PortraitRoundedIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
            <Typography variant="h6" fontWeight={800}>Add a profile photo first</Typography>
            <Typography variant="body2" color="text.secondary">
              Face-verified attendance needs a reference photo on your profile before you can scan in.
            </Typography>
            <Button
              variant="contained"
              component={RouterLink}
              to="/student/profile"
              sx={{ minHeight: 44 }}
            >
              Go to My Profile
            </Button>
          </Box>
        </Card>
      ) : null}

      {step === TAKE_ATTENDANCE_STEP.FACE_VERIFY ? (
        <Card elevation={0} sx={studentTakeAttendanceStyles.stepCard}>
          <Box sx={studentTakeAttendanceStyles.stepper}>
            <FaceRetouchingNaturalRoundedIcon color="primary" />
            <Typography variant="subtitle1" fontWeight={800}>Step 1 — Verify your identity</Typography>
          </Box>
          {faceErrorMessage ? <Alert severity="warning">{faceErrorMessage}</Alert> : null}
          <CameraCapture onCapture={verifyFaceCapture} disabled={isVerifyingFace} />
          {isVerifyingFace ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">Verifying…</Typography>
            </Box>
          ) : null}
        </Card>
      ) : null}

      {step === TAKE_ATTENDANCE_STEP.SCANNING ? (
        <Card elevation={0} sx={studentTakeAttendanceStyles.stepCard}>
          <Box sx={studentTakeAttendanceStyles.stepper}>
            <QrCodeScannerRoundedIcon color="primary" />
            <Typography variant="subtitle1" fontWeight={800}>Step 2 — Scan the QR code</Typography>
          </Box>
          <Alert severity="success" icon={<CheckCircleRoundedIcon fontSize="inherit" />}>
            Face verified — it&apos;s you. Now scan the QR code your instructor is displaying.
          </Alert>
          {scanErrorMessage ? (
            <Alert severity="warning" action={<Button color="inherit" onClick={retryScanning}>Try again</Button>}>
              {scanErrorMessage}
            </Alert>
          ) : null}
          <QrScanner key={scanAttempt} onDetect={submitDecodedScan} />
          {isSubmittingScan ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">Recording attendance…</Typography>
            </Box>
          ) : null}
        </Card>
      ) : null}

      {step === TAKE_ATTENDANCE_STEP.RESULT && scanResult ? (
        <Card elevation={0} sx={studentTakeAttendanceStyles.stepCard}>
          <Box sx={studentTakeAttendanceStyles.resultState}>
            <CheckCircleRoundedIcon color="success" sx={{ fontSize: 56 }} />
            <Typography variant="h6" fontWeight={800}>
              {scanResult.status === 'present' ? "You're marked present" : 'Attendance recorded'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {scanResult.courseCode} · {scanResult.courseName} · {formatSessionDate(scanResult.sessionDate)}
            </Typography>
            <Button variant="outlined" onClick={startOver} sx={{ minHeight: 44, mt: 1 }}>
              Scan another course
            </Button>
          </Box>
        </Card>
      ) : null}
    </Box>
  );
}
