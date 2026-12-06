import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import EventBusyRoundedIcon from '@mui/icons-material/EventBusyRounded';
import HowToRegRoundedIcon from '@mui/icons-material/HowToRegRounded';
import { useSearchParams } from 'react-router-dom';
import { useTeacherCourseOptions } from '@/hooks/useTeacherCourseOptions';
import { AttendanceRosterRow } from './AttendanceRosterRow';
import { ExportAttendanceDialog } from './ExportAttendanceDialog';
import { LiveSessionPanel } from './LiveSessionPanel';
import { teacherAttendanceStyles } from './TeacherAttendance.styles';
import { useAttendanceExport } from './useAttendanceExport';
import { useAttendanceSession } from './useAttendanceSession';
import { useTeacherAttendance } from './useTeacherAttendance';

function formatSessionDate(isoDate) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${isoDate}T00:00:00`));
}

export default function TeacherAttendance() {
  const [searchParams] = useSearchParams();
  const {
    courseOptions,
    isCourseOptionsLoading,
    courseOptionsErrorMessage,
  } = useTeacherCourseOptions();
  const {
    selectedCourseId,
    selectedDate,
    roster,
    isRosterLoading,
    rosterErrorMessage,
    savingStudentId,
    deletingStudentId,
    rowErrorByStudentId,
    statusMessage,
    selectCourse,
    selectDate,
    retryLoading,
    saveRow,
    deleteRow,
    clearStatusMessage,
  } = useTeacherAttendance(searchParams.get('courseId'));
  const {
    activeSession,
    qr,
    isStarting,
    isEnding,
    isLocating,
    sessionErrorMessage,
    geofenceRequired,
    setGeofenceRequired,
    startSession,
    endSession,
  } = useAttendanceSession(selectedCourseId, selectedDate);

  const hasSelection = Boolean(selectedCourseId && selectedDate);
  const showRoster = hasSelection && !isRosterLoading && roster;

  const selectedCourseCode = roster?.courseCode
    ?? courseOptions.find((course) => String(course.id) === selectedCourseId)?.code
    ?? '';
  const {
    isDialogOpen: isExportDialogOpen,
    isExporting,
    exportErrorMessage,
    openExportDialog,
    closeExportDialog,
    exportAttendance,
  } = useAttendanceExport(selectedCourseId, selectedCourseCode);

  return (
    <Box sx={teacherAttendanceStyles.root}>
      <Box>
        <Typography component="h1" variant="h5" sx={teacherAttendanceStyles.pageTitle}>
          Take Attendance
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Record present / absent marks for a course session. Crossing 80% unexcused absence
          withdraws a student from the course automatically.
        </Typography>
      </Box>

      {courseOptionsErrorMessage ? (
        <Alert severity="error">{courseOptionsErrorMessage}</Alert>
      ) : null}

      <Box sx={teacherAttendanceStyles.toolbar}>
        <TextField
          select
          label="Course"
          value={selectedCourseId}
          disabled={isCourseOptionsLoading}
          onChange={(event) => selectCourse(event.target.value)}
          sx={teacherAttendanceStyles.toolbarField}
        >
          {courseOptions.map((course) => (
            <MenuItem key={course.id} value={String(course.id)}>
              {course.code} — {course.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          type="date"
          label="Session date"
          value={selectedDate}
          onChange={(event) => selectDate(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={teacherAttendanceStyles.toolbarField}
        />
        <Button
          variant="outlined"
          startIcon={<DownloadRoundedIcon />}
          disabled={!selectedCourseId}
          onClick={openExportDialog}
          sx={teacherAttendanceStyles.exportButton}
        >
          Export
        </Button>
      </Box>

      {hasSelection ? (
        <LiveSessionPanel
          activeSession={activeSession}
          qr={qr}
          isStarting={isStarting}
          isEnding={isEnding}
          isLocating={isLocating}
          sessionErrorMessage={sessionErrorMessage}
          geofenceRequired={geofenceRequired}
          onGeofenceRequiredChange={setGeofenceRequired}
          onStart={startSession}
          onEnd={() => endSession(retryLoading)}
        />
      ) : null}

      {rosterErrorMessage ? (
        <Alert
          severity="error"
          action={<Button color="inherit" onClick={retryLoading}>Try again</Button>}
        >
          {rosterErrorMessage}
        </Alert>
      ) : null}

      {!hasSelection ? (
        <Box sx={teacherAttendanceStyles.promptState}>
          <HowToRegRoundedIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
          <Typography variant="h6" fontWeight={800}>Choose a course and date</Typography>
          <Typography variant="body2" color="text.secondary">
            The class roster for that session appears here.
          </Typography>
        </Box>
      ) : null}

      {hasSelection && isRosterLoading ? (
        <Box sx={teacherAttendanceStyles.loadingState} role="status">
          <CircularProgress aria-label="Loading roster" />
        </Box>
      ) : null}

      {showRoster && roster.entries.length === 0 ? (
        <Box sx={teacherAttendanceStyles.promptState}>
          <EventBusyRoundedIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
          <Typography variant="h6" fontWeight={800}>No students enrolled</Typography>
          <Typography variant="body2" color="text.secondary">
            This course has no enrolled students to mark yet.
          </Typography>
        </Box>
      ) : null}

      {showRoster && roster.entries.length > 0 ? (
        <Card elevation={0} sx={teacherAttendanceStyles.rosterCard}>
          <Box sx={teacherAttendanceStyles.rosterHeader}>
            <Typography variant="subtitle1" fontWeight={800}>
              {roster.courseCode} · {formatSessionDate(roster.date)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {roster.entries.length} students
            </Typography>
          </Box>

          <Box sx={teacherAttendanceStyles.desktopRoster}>
            {roster.entries.map((entry) => (
              <AttendanceRosterRow
                key={`d-${roster.courseId}-${roster.date}-${entry.studentId}-${entry.attendanceId ?? 'new'}`}
                entry={entry}
                variant="desktop"
                isSaving={savingStudentId === entry.studentId}
                isDeleting={deletingStudentId === entry.studentId}
                errorMessage={rowErrorByStudentId[entry.studentId]}
                onSave={saveRow}
                onDelete={deleteRow}
              />
            ))}
          </Box>

          <Box sx={teacherAttendanceStyles.mobileRoster}>
            {roster.entries.map((entry) => (
              <AttendanceRosterRow
                key={`m-${roster.courseId}-${roster.date}-${entry.studentId}-${entry.attendanceId ?? 'new'}`}
                entry={entry}
                variant="mobile"
                isSaving={savingStudentId === entry.studentId}
                isDeleting={deletingStudentId === entry.studentId}
                errorMessage={rowErrorByStudentId[entry.studentId]}
                onSave={saveRow}
                onDelete={deleteRow}
              />
            ))}
          </Box>
        </Card>
      ) : null}

      <ExportAttendanceDialog
        open={isExportDialogOpen}
        isExporting={isExporting}
        errorMessage={exportErrorMessage}
        onClose={closeExportDialog}
        onExport={exportAttendance}
      />

      <Snackbar
        open={Boolean(statusMessage)}
        autoHideDuration={5000}
        onClose={clearStatusMessage}
        message={statusMessage}
      />
    </Box>
  );
}
