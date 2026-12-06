import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useStudentDashboard } from './useStudentDashboard';
import styles from './StudentDashboard.module.css';

const today = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const STAT_DETAILS = [
  {
    label: 'Total Sessions',
    valueKey: 'totalSessions',
    icon: 'event_note',
    color: '#1565C0',
    bg: '#EFF6FF',
  },
  {
    label: 'Present',
    valueKey: 'presentCount',
    icon: 'check_circle',
    color: '#00897B',
    bg: '#F0FDF9',
  },
  {
    label: 'Absent',
    valueKey: 'absentCount',
    icon: 'cancel',
    color: '#D32F2F',
    bg: '#FFF1F1',
  },
];

function formatSessionTime(startTime) {
  if (!startTime) return 'Time TBA';

  const [hourValue, minuteValue] = startTime.split(':').map(Number);
  const period = hourValue >= 12 ? 'PM' : 'AM';
  const displayHour = hourValue % 12 || 12;
  return `${String(displayHour).padStart(2, '0')}:${String(minuteValue).padStart(2, '0')} ${period}`;
}

function StudentDashboard() {
  const { user } = useAuth();
  const {
    attendanceSummary,
    attendanceRate,
    todaySessions,
    enrolledCourses,
  } = useStudentDashboard();
  const firstName = user?.userName?.split(' ')[0] ?? 'Student';
  const attendancePct = attendanceRate.data.attendancePercentage;
  const withdrawnCourseCount = enrolledCourses.data
    .filter((course) => course.enrollmentStatus === 'Withdrawn').length;

  return (
    <Box className={styles.root}>

      <Card className={styles.welcomeCard} elevation={0}>
        <CardContent className={styles.welcomeContent}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              Welcome back, {firstName}! 👋
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              {today}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {attendanceSummary.errorMessage ? (
        <Alert
          severity="error"
          sx={{ mb: 1.5 }}
          action={<Button color="inherit" size="small" onClick={attendanceSummary.retry}>Retry</Button>}
        >
          {attendanceSummary.errorMessage}
        </Alert>
      ) : null}

      {!enrolledCourses.isLoading && !enrolledCourses.errorMessage && withdrawnCourseCount > 0 ? (
        <Alert
          severity="warning"
          sx={{ mb: 1.5 }}
          action={(
            <Button color="inherit" size="small" component={RouterLink} to="/student/courses">
              View courses
            </Button>
          )}
        >
          You have been withdrawn from {withdrawnCourseCount}{' '}
          course{withdrawnCourseCount === 1 ? '' : 's'} for attendance. Open a withdrawn course to
          submit an excuse.
        </Alert>
      ) : null}

      <Box className={styles.statsRow} aria-busy={attendanceSummary.isLoading}>
        {STAT_DETAILS.map((statDetails) => (
          <Card key={statDetails.label} className={styles.statCard} elevation={0}>
            <CardContent className={styles.statContent}>
              <Box className={styles.statIcon} style={{ background: statDetails.bg }}>
                <span className="material-symbols-outlined" style={{ color: statDetails.color, fontSize: 26 }}>
                  {statDetails.icon}
                </span>
              </Box>
              <Box>
                {attendanceSummary.isLoading ? (
                  <CircularProgress size={28} aria-label={`Loading ${statDetails.label}`} />
                ) : (
                  <Typography variant="h4" sx={{ fontWeight: 800, color: statDetails.color, lineHeight: 1 }}>
                    {attendanceSummary.data[statDetails.valueKey]}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                  {statDetails.label}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Box className={styles.grid}>

        <Card elevation={0} className={styles.tableCard}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
              <span className="material-symbols-outlined" style={{ color: '#1565C0' }}>calendar_today</span>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Today's Sessions</Typography>
            </Box>
            {todaySessions.errorMessage ? (
              <Alert
                severity="error"
                action={<Button color="inherit" size="small" onClick={todaySessions.retry}>Retry</Button>}
              >
                {todaySessions.errorMessage}
              </Alert>
            ) : (
              <TableContainer>
                <Table size="small" aria-busy={todaySessions.isLoading}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Course</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Time</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Room</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {todaySessions.isLoading ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
                          <CircularProgress size={28} aria-label="Loading today's sessions" />
                        </TableCell>
                      </TableRow>
                    ) : todaySessions.data.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
                          No sessions are scheduled for today.
                        </TableCell>
                      </TableRow>
                    ) : todaySessions.data.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell sx={{ fontWeight: 500 }}>{row.course}</TableCell>
                        <TableCell>{formatSessionTime(row.startTime)}</TableCell>
                        <TableCell>{row.room || 'Room TBA'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>

        <Card elevation={0} className={styles.attendanceCard}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
              <span className="material-symbols-outlined" style={{ color: '#1565C0' }}>insert_chart</span>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Attendance Rate</Typography>
            </Box>

            {attendanceRate.errorMessage ? (
              <Alert
                severity="error"
                action={<Button color="inherit" size="small" onClick={attendanceRate.retry}>Retry</Button>}
              >
                {attendanceRate.errorMessage}
              </Alert>
            ) : attendanceRate.isLoading ? (
              <Box className={styles.donutWrap} role="status">
                <CircularProgress aria-label="Loading attendance rate" />
              </Box>
            ) : (
              <>
                <Box className={styles.donutWrap}>
                  <svg viewBox="0 0 120 120" className={styles.donut} aria-label={`Attendance rate: ${attendancePct}%`}>
                    <circle cx="60" cy="60" r="50" fill="none" stroke="#F1F5F9" strokeWidth="14" />
                    <circle
                      cx="60" cy="60" r="50"
                      fill="none"
                      stroke="#1565C0"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeDasharray={`${(attendancePct / 100) * 314} 314`}
                      transform="rotate(-90 60 60)"
                    />
                    <text x="60" y="65" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0F172A">
                      {attendancePct}%
                    </text>
                  </svg>
                </Box>

                <Box className={styles.legend}>
                  <Box className={styles.legendItem}>
                    <Box className={styles.legendDot} style={{ background: '#1565C0' }} />
                    <Typography variant="body2">Present ({attendanceRate.data.presentCount})</Typography>
                  </Box>
                  <Box className={styles.legendItem}>
                    <Box className={styles.legendDot} style={{ background: '#FCA5A5' }} />
                    <Typography variant="body2">Absent ({attendanceRate.data.absentCount})</Typography>
                  </Box>
                </Box>
              </>
            )}
          </CardContent>
        </Card>

      </Box>
    </Box>
  );
}

export default StudentDashboard;
