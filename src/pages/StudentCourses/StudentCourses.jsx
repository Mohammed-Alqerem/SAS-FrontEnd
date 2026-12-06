import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import NoteAddRoundedIcon from '@mui/icons-material/NoteAddRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { ExcuseSubmissionDialog } from '@/components/ExcuseSubmissionDialog/ExcuseSubmissionDialog';
import { EXCUSE_STATUS_CHIP_COLOR } from '@/constants/withdrawal';
import { studentCoursesStyles } from './StudentCourses.styles';
import { useAttendanceExcuse } from './useAttendanceExcuse';
import { useStudentCourses } from './useStudentCourses';

const COURSE_PALETTES = Object.freeze([
  Object.freeze({ main: '#1565c0', light: '#eff6ff', text: '#174ea6' }),
  Object.freeze({ main: '#7c3aed', light: '#f5f3ff', text: '#6d28d9' }),
  Object.freeze({ main: '#00897b', light: '#ecfdf8', text: '#087f6d' }),
  Object.freeze({ main: '#d97706', light: '#fff8e8', text: '#a15c00' }),
]);

const ATTENDANCE_PALETTES = Object.freeze({
  present: Object.freeze({ label: 'Present', color: '#087f6d', background: '#e8f8f4' }),
  absent: Object.freeze({ label: 'Absent', color: '#c62828', background: '#fff0f0' }),
  excused: Object.freeze({ label: 'Excused', color: '#1565c0', background: '#eff6ff' }),
});

function formatCourseTime(timeValue) {
  if (!timeValue) return 'Time TBA';

  const [hourValue, minuteValue] = timeValue.split(':').map(Number);
  const period = hourValue >= 12 ? 'PM' : 'AM';
  const displayHour = hourValue % 12 || 12;
  return `${String(displayHour).padStart(2, '0')}:${String(minuteValue).padStart(2, '0')} ${period}`;
}

function formatCourseTimeRange(course) {
  if (!course.startTime && !course.endTime) return 'Time TBA';
  if (!course.endTime) return formatCourseTime(course.startTime);
  return `${formatCourseTime(course.startTime)} – ${formatCourseTime(course.endTime)}`;
}

function formatAttendanceDate(dateValue) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${dateValue}T00:00:00`));
}

function AttendanceStatusChip({ status }) {
  const attendancePalette = ATTENDANCE_PALETTES[status] ?? ATTENDANCE_PALETTES.present;

  return (
    <Chip
      label={attendancePalette.label}
      size="small"
      sx={{
        color: attendancePalette.color,
        backgroundColor: attendancePalette.background,
        border: `1px solid ${attendancePalette.color}24`,
        fontWeight: 700,
      }}
    />
  );
}

function CourseCard({ course, palette, onOpenDetails, onOpenAttendance, onOpenWithdrawal }) {
  const isWithdrawn = course.enrollmentStatus === 'Withdrawn';

  return (
    <Card elevation={0} sx={studentCoursesStyles.courseCard}>
      <Box sx={{ ...studentCoursesStyles.courseAccent, backgroundColor: palette.main }} />
      <CardContent sx={studentCoursesStyles.courseContent}>
        <Box sx={studentCoursesStyles.courseHeading}>
          <Box>
            <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
              <Chip
                label={course.code}
                size="small"
                sx={{ color: palette.text, backgroundColor: palette.light, fontWeight: 800 }}
              />
              {isWithdrawn ? (
                <Chip label="Withdrawn" size="small" color="error" sx={{ fontWeight: 800 }} />
              ) : null}
            </Box>
            <Typography variant="h6" sx={{ mt: 1.5, fontWeight: 800, lineHeight: 1.25 }}>
              {course.name}
            </Typography>
          </Box>
          <MenuBookRoundedIcon sx={{ color: palette.main, fontSize: 30 }} />
        </Box>

        <Box sx={studentCoursesStyles.courseMeta}>
          <Box sx={studentCoursesStyles.metaRow}>
            <PersonOutlineRoundedIcon fontSize="small" />
            <Typography variant="body2">{course.instructor || 'Instructor TBA'}</Typography>
          </Box>
          <Box sx={studentCoursesStyles.metaRow}>
            <CalendarMonthRoundedIcon fontSize="small" />
            <Typography variant="body2">{course.scheduleDays || 'Schedule TBA'}</Typography>
          </Box>
          <Box sx={studentCoursesStyles.metaRow}>
            <AccessTimeRoundedIcon fontSize="small" />
            <Typography variant="body2">{formatCourseTimeRange(course)}</Typography>
          </Box>
          <Box sx={studentCoursesStyles.metaRow}>
            <LocationOnOutlinedIcon fontSize="small" />
            <Typography variant="body2">{course.room || 'Room TBA'}</Typography>
          </Box>
        </Box>
      </CardContent>
      <CardActions sx={studentCoursesStyles.cardActions}>
        {isWithdrawn ? (
          <Button
            variant="contained"
            color="error"
            startIcon={<ReportProblemRoundedIcon />}
            onClick={() => onOpenWithdrawal(course)}
            sx={{ ...studentCoursesStyles.actionButton, gridColumn: '1 / -1' }}
          >
            Withdrawal &amp; Excuse
          </Button>
        ) : (
          <>
            <Button
              variant="outlined"
              startIcon={<InfoOutlinedIcon />}
              onClick={() => onOpenDetails(course)}
              sx={studentCoursesStyles.actionButton}
            >
              Details
            </Button>
            <Button
              variant="contained"
              startIcon={<FactCheckRoundedIcon />}
              onClick={() => onOpenAttendance(course)}
              sx={studentCoursesStyles.actionButton}
            >
              Attendance
            </Button>
          </>
        )}
      </CardActions>
    </Card>
  );
}

function DialogHeading({ course, icon, titleId, title, onClose }) {
  return (
    <DialogTitle id={titleId} sx={studentCoursesStyles.dialogTitle}>
      <Box sx={studentCoursesStyles.dialogHeading}>
        {icon}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="overline" color="primary.main" fontWeight={800}>
            {course.code}
          </Typography>
          <Typography variant="h6" fontWeight={800}>{title}</Typography>
        </Box>
      </Box>
      <IconButton aria-label="Close dialog" onClick={onClose} sx={studentCoursesStyles.closeButton}>
        <CloseRoundedIcon />
      </IconButton>
    </DialogTitle>
  );
}

function DialogLoading({ label }) {
  return (
    <Box sx={studentCoursesStyles.dialogLoading} role="status">
      <CircularProgress aria-label={label} />
    </Box>
  );
}

function DialogError({ message, onRetry }) {
  return (
    <Alert
      severity="error"
      action={<Button color="inherit" onClick={onRetry}>Try again</Button>}
    >
      {message}
    </Alert>
  );
}

function CourseDetailsDialog({ dialog, fullScreen, onClose, onRetry }) {
  if (!dialog) return null;

  const courseDetails = dialog.data
    ? [
      {
        label: 'Instructor',
        value: dialog.data.instructor || 'Instructor TBA',
        icon: <PersonOutlineRoundedIcon fontSize="small" />,
      },
      {
        label: 'Department',
        value: dialog.data.department || 'Not provided',
        icon: <SchoolOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Schedule',
        value: dialog.data.scheduleDays || 'Schedule TBA',
        icon: <CalendarMonthRoundedIcon fontSize="small" />,
      },
      {
        label: 'Time',
        value: formatCourseTimeRange(dialog.data),
        icon: <AccessTimeRoundedIcon fontSize="small" />,
      },
      {
        label: 'Room',
        value: dialog.data.room || 'Room TBA',
        icon: <LocationOnOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Semester',
        value: dialog.data.semester || 'Not provided',
        icon: <MenuBookRoundedIcon fontSize="small" />,
      },
    ]
    : [];

  return (
    <Dialog
      open
      fullWidth
      fullScreen={fullScreen}
      maxWidth="sm"
      onClose={onClose}
      aria-labelledby="student-course-details-title"
    >
      <DialogHeading
        course={dialog.course}
        icon={<InfoOutlinedIcon color="primary" />}
        titleId="student-course-details-title"
        title={dialog.course.name}
        onClose={onClose}
      />
      <DialogContent dividers>
        {dialog.isLoading ? <DialogLoading label="Loading course details" /> : null}
        {dialog.errorMessage ? (
          <DialogError message={dialog.errorMessage} onRetry={onRetry} />
        ) : null}
        {dialog.data ? (
          <>
            <Typography variant="subtitle2" fontWeight={800}>About this course</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, lineHeight: 1.75 }}>
              {dialog.data.description || 'No course description is available.'}
            </Typography>
            <Box sx={studentCoursesStyles.detailGrid}>
              {courseDetails.map((courseDetail) => (
                <Box key={courseDetail.label} sx={studentCoursesStyles.detailItem}>
                  <Box sx={studentCoursesStyles.detailLabel}>
                    {courseDetail.icon}
                    <Typography variant="caption" fontWeight={700}>{courseDetail.label}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={700}>{courseDetail.value}</Typography>
                </Box>
              ))}
            </Box>
          </>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ minHeight: 44 }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

function AttendanceExcuseCell({ record, excuseInfo }) {
  if (record.status === 'present') {
    return <Typography variant="body2" color="text.secondary">—</Typography>;
  }

  if (excuseInfo.isExcuseInfoLoading) {
    return <CircularProgress size={16} aria-label="Loading excuse options" />;
  }

  const existingExcuse = excuseInfo.excuseByAttendanceId.get(record.id);
  if (existingExcuse) {
    return (
      <Chip
        size="small"
        label={existingExcuse.status}
        color={EXCUSE_STATUS_CHIP_COLOR[existingExcuse.status] ?? 'default'}
      />
    );
  }

  if (record.status === 'excused' || !excuseInfo.excusableAttendanceIds.has(record.id)) {
    return <Typography variant="body2" color="text.secondary">—</Typography>;
  }

  if (!excuseInfo.canSubmitExcuse) {
    return (
      <Tooltip title="An excuse for this course is already under review.">
        <span>
          <Button size="small" variant="outlined" disabled>Submit excuse</Button>
        </span>
      </Tooltip>
    );
  }

  return (
    <Button
      size="small"
      variant="outlined"
      startIcon={<NoteAddRoundedIcon />}
      onClick={() => excuseInfo.onRequestExcuse(record)}
    >
      Submit excuse
    </Button>
  );
}

function CourseAttendanceContent({ attendance, excuseInfo }) {
  const excusedCount = attendance.records.filter((record) => record.isExcused).length;

  return (
    <>
      <Box sx={studentCoursesStyles.attendanceSummary}>
        <Box sx={studentCoursesStyles.attendanceStatistic}>
          <Typography variant="h5" fontWeight={900}>{attendance.totalSessions}</Typography>
          <Typography variant="caption" color="text.secondary">Recorded sessions</Typography>
        </Box>
        <Box sx={studentCoursesStyles.attendanceStatistic}>
          <Typography variant="h5" fontWeight={900} sx={{ color: '#087f6d' }}>
            {attendance.presentCount}
          </Typography>
          <Typography variant="caption" color="text.secondary">Present</Typography>
        </Box>
        <Box sx={studentCoursesStyles.attendanceStatistic}>
          <Typography variant="h5" fontWeight={900} color="primary.main">
            {Math.round(attendance.attendanceRate)}%
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Attendance rate · {attendance.absentCount} absent
            {excusedCount > 0 ? ` · ${excusedCount} excused` : ''}
          </Typography>
        </Box>
      </Box>

      {excuseInfo.excuseLoadErrorMessage ? (
        <Alert severity="warning" sx={{ mb: 2 }}>{excuseInfo.excuseLoadErrorMessage}</Alert>
      ) : null}

      {attendance.records.length === 0 ? (
        <Box sx={studentCoursesStyles.attendanceEmptyState}>
          <FactCheckRoundedIcon sx={{ color: 'text.disabled', fontSize: 48 }} />
          <Typography variant="subtitle1" fontWeight={800}>No attendance records</Typography>
          <Typography variant="body2" color="text.secondary">
            Attendance will appear after the first recorded session.
          </Typography>
        </Box>
      ) : (
        <>
          <TableContainer
            component={Paper}
            elevation={0}
            variant="outlined"
            sx={studentCoursesStyles.desktopAttendanceTable}
          >
            <Table aria-label={`${attendance.courseName} attendance records`}>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Notes</TableCell>
                  <TableCell>Excuse</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attendance.records.map((attendanceRecord) => (
                  <TableRow key={attendanceRecord.id} hover>
                    <TableCell>{formatAttendanceDate(attendanceRecord.date)}</TableCell>
                    <TableCell><AttendanceStatusChip status={attendanceRecord.status} /></TableCell>
                    <TableCell>{attendanceRecord.notes || '—'}</TableCell>
                    <TableCell>
                      <AttendanceExcuseCell record={attendanceRecord} excuseInfo={excuseInfo} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={studentCoursesStyles.mobileAttendanceList}>
            {attendance.records.map((attendanceRecord) => (
              <Box key={attendanceRecord.id} sx={studentCoursesStyles.mobileAttendanceRecord}>
                <Box sx={studentCoursesStyles.mobileAttendanceHeader}>
                  <Typography variant="body2" fontWeight={700}>
                    {formatAttendanceDate(attendanceRecord.date)}
                  </Typography>
                  <AttendanceStatusChip status={attendanceRecord.status} />
                </Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mt: 1.25 }}
                >
                  {attendanceRecord.notes || 'No notes for this session.'}
                </Typography>
                {attendanceRecord.status !== 'present' ? (
                  <Box sx={{ mt: 1.25 }}>
                    <AttendanceExcuseCell record={attendanceRecord} excuseInfo={excuseInfo} />
                  </Box>
                ) : null}
              </Box>
            ))}
          </Box>
        </>
      )}
    </>
  );
}

function CourseAttendanceDialog({ dialog, excuseInfo, fullScreen, onClose, onRetry }) {
  if (!dialog) return null;

  return (
    <Dialog
      open
      fullWidth
      fullScreen={fullScreen}
      maxWidth="md"
      onClose={onClose}
      aria-labelledby="student-course-attendance-title"
    >
      <DialogHeading
        course={dialog.course}
        icon={<FactCheckRoundedIcon color="primary" />}
        titleId="student-course-attendance-title"
        title={`${dialog.course.name} attendance`}
        onClose={onClose}
      />
      <DialogContent dividers>
        {dialog.isLoading ? <DialogLoading label="Loading course attendance" /> : null}
        {dialog.errorMessage ? (
          <DialogError message={dialog.errorMessage} onRetry={onRetry} />
        ) : null}
        {dialog.data ? (
          <CourseAttendanceContent attendance={dialog.data} excuseInfo={excuseInfo} />
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ minHeight: 44 }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

function StudentCourses() {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const {
    courses,
    isLoading,
    errorMessage,
    activeDialog,
    retryCourses,
    openCourseDetails,
    openCourseAttendance,
    retryDialog,
    closeDialog,
  } = useStudentCourses();
  const detailsDialog = activeDialog?.type === 'details' ? activeDialog : null;
  const attendanceDialog = activeDialog?.type === 'attendance' ? activeDialog : null;
  const {
    isExcuseInfoLoading,
    excuseLoadErrorMessage,
    canSubmitExcuse,
    excuseByAttendanceId,
    excusableAttendanceIds,
    activeAbsence,
    isSubmittingExcuse,
    submitExcuseErrorMessage,
    excuseSuccessMessage,
    openExcuseDialog,
    closeExcuseDialog,
    submitExcuse,
    clearExcuseSuccessMessage,
  } = useAttendanceExcuse(attendanceDialog?.course.id ?? null);
  const attendanceExcuseInfo = {
    isExcuseInfoLoading,
    excuseLoadErrorMessage,
    canSubmitExcuse,
    excuseByAttendanceId,
    excusableAttendanceIds,
    onRequestExcuse: openExcuseDialog,
  };
  const courseSemesters = [...new Set(courses.map((course) => course.semester).filter(Boolean))];
  const enrollmentLabel = courseSemesters.length === 1
    ? `${courseSemesters[0]} · ${courses.length} courses`
    : `${courses.length} enrolled courses`;
  const withdrawnCount = courses.filter((course) => course.enrollmentStatus === 'Withdrawn').length;

  return (
    <Box sx={studentCoursesStyles.root}>
      <Box sx={studentCoursesStyles.pageHeader}>
        <Box>
          <Typography component="h1" variant="h5" sx={studentCoursesStyles.pageTitle}>
            My Courses
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            View your enrolled courses, course information, and attendance records.
          </Typography>
        </Box>
        {!isLoading && !errorMessage ? (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              label={enrollmentLabel}
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
            {withdrawnCount > 0 ? (
              <Chip
                label={`${withdrawnCount} withdrawn`}
                color="error"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
            ) : null}
          </Box>
        ) : null}
      </Box>

      {errorMessage ? (
        <Alert
          severity="error"
          action={<Button color="inherit" onClick={retryCourses}>Try again</Button>}
        >
          {errorMessage}
        </Alert>
      ) : null}

      {isLoading ? (
        <Box sx={studentCoursesStyles.loadingState} role="status">
          <CircularProgress aria-label="Loading student courses" />
        </Box>
      ) : null}

      {!isLoading && !errorMessage && courses.length === 0 ? (
        <Box sx={studentCoursesStyles.emptyState}>
          <SchoolOutlinedIcon sx={{ color: 'text.disabled', fontSize: 52 }} />
          <Typography variant="h6" fontWeight={800}>No enrolled courses</Typography>
          <Typography variant="body2" color="text.secondary">
            Courses assigned to your account will appear here.
          </Typography>
        </Box>
      ) : null}

      {!isLoading && courses.length > 0 ? (
        <Box sx={studentCoursesStyles.coursesGrid}>
          {courses.map((course, courseIndex) => (
            <CourseCard
              key={course.id}
              course={course}
              palette={COURSE_PALETTES[courseIndex % COURSE_PALETTES.length]}
              onOpenDetails={openCourseDetails}
              onOpenAttendance={openCourseAttendance}
              onOpenWithdrawal={(withdrawnCourse) => navigate(`/student/courses/${withdrawnCourse.id}/withdrawal`)}
            />
          ))}
        </Box>
      ) : null}

      <CourseDetailsDialog
        dialog={detailsDialog}
        fullScreen={isMobile}
        onClose={closeDialog}
        onRetry={retryDialog}
      />
      <CourseAttendanceDialog
        dialog={attendanceDialog}
        excuseInfo={attendanceExcuseInfo}
        fullScreen={isMobile}
        onClose={closeDialog}
        onRetry={retryDialog}
      />

      <ExcuseSubmissionDialog
        key={activeAbsence?.id ?? 'closed'}
        open={Boolean(activeAbsence)}
        courseCode={attendanceDialog?.course.code ?? ''}
        courseName={attendanceDialog?.course.name ?? ''}
        absenceDate={activeAbsence ? formatAttendanceDate(activeAbsence.date) : ''}
        isSubmitting={isSubmittingExcuse}
        submitErrorMessage={submitExcuseErrorMessage}
        onClose={closeExcuseDialog}
        onSubmit={submitExcuse}
      />

      <Snackbar
        open={Boolean(excuseSuccessMessage)}
        autoHideDuration={4000}
        onClose={clearExcuseSuccessMessage}
        message={excuseSuccessMessage}
      />
    </Box>
  );
}

export default StudentCourses;
