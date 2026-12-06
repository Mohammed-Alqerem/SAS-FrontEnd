import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import EventIcon from '@mui/icons-material/Event';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import GridViewIcon from '@mui/icons-material/GridView';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ScheduleIcon from '@mui/icons-material/Schedule';
import SchoolIcon from '@mui/icons-material/School';
import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import ViewListIcon from '@mui/icons-material/ViewList';
import {
  getAttendanceLevelPalette,
  TEACHER_COURSE_PALETTES,
} from '@/theme/theme';
import { useTeacherCourses } from './useTeacherCourses';
import styles from './TeacherCourses.module.css';

function formatTime(timeValue) {
  if (!timeValue) {
    return '';
  }

  const [hours, minutes] = timeValue.split(':').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(2000, 0, 1, hours, minutes));
}

function getScheduleTime(course) {
  const formattedStartTime = formatTime(course.startTime);
  const formattedEndTime = formatTime(course.endTime);

  return [formattedStartTime, formattedEndTime]
    .filter(Boolean)
    .join(' - ');
}

function getStudentInitial(studentName) {
  return studentName.trim().charAt(0).toUpperCase() || '?';
}

function AttendanceRing({ attendanceRate, color }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const normalizedAttendanceRate = Math.round(attendanceRate);
  const strokeOffset = circumference - (normalizedAttendanceRate / 100) * circumference;

  return (
    <svg
      width={56}
      height={56}
      viewBox="0 0 56 56"
      role="img"
      aria-label={`${normalizedAttendanceRate}% attendance`}
    >
      <circle cx={28} cy={28} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={5} />
      <circle
        cx={28}
        cy={28}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeDasharray={circumference}
        strokeDashoffset={strokeOffset}
        strokeLinecap="round"
        transform="rotate(-90 28 28)"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
      <text x={28} y={33} textAnchor="middle" fontSize={11} fontWeight={700} fill="#111827">
        {normalizedAttendanceRate}%
      </text>
    </svg>
  );
}

function StudentPreview({ course, palette }) {
  const additionalStudentCount = Math.max(
    0,
    course.studentCount - course.studentPreviews.length,
  );

  return (
    <Box className={styles.studentInfo}>
      <Box className={styles.avatarStack}>
        {course.studentPreviews.map((student, studentIndex) => (
          <Avatar
            key={student.id}
            className={styles.avatar}
            sx={{
              backgroundColor: palette.avatar,
              color: palette.text,
              zIndex: course.studentPreviews.length - studentIndex,
            }}
          >
            {getStudentInitial(student.name)}
          </Avatar>
        ))}
        {additionalStudentCount > 0 ? (
          <Avatar
            className={styles.avatar}
            sx={{ backgroundColor: palette.main, color: '#fff' }}
          >
            +{additionalStudentCount}
          </Avatar>
        ) : null}
      </Box>
      <Typography className={styles.studentCount}>
        <strong>{course.studentCount}</strong> students
      </Typography>
    </Box>
  );
}

function CourseChips({ course }) {
  const scheduleTime = getScheduleTime(course);

  return (
    <Box className={styles.chips}>
      {course.scheduleDays ? (
        <Chip size="small" icon={<EventIcon />} label={course.scheduleDays} />
      ) : null}
      {scheduleTime ? (
        <Chip size="small" icon={<ScheduleIcon />} label={scheduleTime} />
      ) : null}
      {course.room ? (
        <Chip size="small" icon={<LocationOnIcon />} label={course.room} />
      ) : null}
    </Box>
  );
}

function CourseCard({ course, palette, onOpenDetails, onTakeAttendance, onReviewExcuses }) {
  return (
    <Card component="article" className={styles.card}>
      <Box className={styles.cardBar} sx={{ backgroundColor: palette.main }} />
      <Box className={styles.cardBody}>
        <Box className={styles.cardTop}>
          <Box
            className={styles.cardIcon}
            sx={{ backgroundColor: palette.light, color: palette.main }}
          >
            <SchoolIcon fontSize="small" />
          </Box>
          {course.semester ? <Chip size="small" label={course.semester} /> : null}
        </Box>
        <Typography className={styles.courseCode}>{course.code}</Typography>
        <Typography component="h2" className={styles.courseName}>{course.name}</Typography>
        <Typography className={styles.courseDesc}>{course.description}</Typography>
        <CourseChips course={course} />
        <Box className={styles.cardStats}>
          <Box className={styles.ringWrap}>
            <AttendanceRing attendanceRate={course.attendanceRate} color={palette.main} />
            <Typography className={styles.ringLabel}>Attendance</Typography>
          </Box>
          <StudentPreview course={course} palette={palette} />
        </Box>
        <Box
          className={styles.cardFooter}
          sx={{ flexWrap: 'wrap', gap: 1, justifyContent: 'flex-start' }}
        >
          <Button
            size="small"
            variant="outlined"
            startIcon={<InfoOutlinedIcon fontSize="small" />}
            onClick={() => onOpenDetails(course)}
            className={styles.detailsButton}
          >
            Details
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<HowToRegIcon fontSize="small" />}
            onClick={() => onTakeAttendance(course)}
            className={styles.detailsButton}
          >
            Attendance
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<FactCheckIcon fontSize="small" />}
            onClick={() => onReviewExcuses(course)}
            className={styles.detailsButton}
          >
            Excuses
          </Button>
        </Box>
      </Box>
    </Card>
  );
}

function CourseList({ courses }) {
  return (
    <Box className={styles.listView}>
      <Box className={styles.listHeader}>
        <span style={{ flex: 2 }}>Course</span>
        <span>Schedule</span>
        <span>Students</span>
        <span>Attendance</span>
      </Box>
      {courses.map((course, courseIndex) => {
        const palette = TEACHER_COURSE_PALETTES[
          courseIndex % TEACHER_COURSE_PALETTES.length
        ];
        const attendanceRate = Math.round(course.attendanceRate);
        const attendancePalette = getAttendanceLevelPalette(attendanceRate);

        return (
          <Box key={course.id} className={styles.listRow}>
            <Box className={styles.listCourse}>
              <Box className={styles.listDot} sx={{ backgroundColor: palette.main }} />
              <Box>
                <Typography className={styles.listCode}>{course.code}</Typography>
                <Typography className={styles.listName}>{course.name}</Typography>
              </Box>
            </Box>
            <Box className={styles.listCell}>
              <Typography className={styles.listCellMain}>{course.scheduleDays || 'Not scheduled'}</Typography>
              <Typography className={styles.listCellSub}>{getScheduleTime(course)}</Typography>
            </Box>
            <Box className={styles.listCell}>
              <Typography className={styles.listCellMain}>{course.studentCount}</Typography>
              <Typography className={styles.listCellSub}>{course.room}</Typography>
            </Box>
            <Box className={styles.listCell}>
              <Box className={styles.rateRow}>
                <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, minWidth: 36 }}>
                  {attendanceRate}%
                </Typography>
                <Box className={styles.rateBar}>
                  <Box
                    className={styles.rateBarFill}
                    sx={{
                      width: `${attendanceRate}%`,
                      backgroundColor: attendancePalette.main,
                    }}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

function CourseDetailsGrid({ courseDetails }) {
  return (
    <Box className={styles.dialogDetailGrid}>
      <Box className={styles.dialogDetailItem}>
        <Typography className={styles.dialogDetailLabel}>Semester</Typography>
        <Typography className={styles.dialogDetailValue}>
          {courseDetails.semester || 'Not set'}
        </Typography>
      </Box>
      <Box className={styles.dialogDetailItem}>
        <Typography className={styles.dialogDetailLabel}>Students</Typography>
        <Typography className={styles.dialogDetailValue}>{courseDetails.studentCount}</Typography>
      </Box>
      <Box className={styles.dialogDetailItem}>
        <Typography className={styles.dialogDetailLabel}>Attendance rate</Typography>
        <Typography className={styles.dialogDetailValue}>
          {Math.round(courseDetails.attendanceRate)}%
        </Typography>
      </Box>
      <Box className={styles.dialogDetailItem}>
        <Typography className={styles.dialogDetailLabel}>Recorded sessions</Typography>
        <Typography className={styles.dialogDetailValue}>
          {courseDetails.attendanceRecords}
        </Typography>
      </Box>
    </Box>
  );
}

function EnrolledStudentsList({ students }) {
  if (students.length === 0) {
    return (
      <Typography className={styles.dialogEmpty}>
        No students are enrolled in this course yet.
      </Typography>
    );
  }

  return (
    <Box className={styles.studentsTable}>
      {students.map((student) => {
        const studentAttendanceRate = Math.round(student.attendanceRate);
        const attendancePalette = getAttendanceLevelPalette(studentAttendanceRate);

        return (
          <Box key={student.id} className={styles.studentsTableRow}>
            <Typography className={styles.studentsTableName}>{student.name}</Typography>
            <Box className={styles.rateRow} sx={{ flex: 1, maxWidth: 180 }}>
              <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, minWidth: 36 }}>
                {studentAttendanceRate}%
              </Typography>
              <Box className={styles.rateBar}>
                <Box
                  className={styles.rateBarFill}
                  sx={{ width: `${studentAttendanceRate}%`, backgroundColor: attendancePalette.main }}
                />
              </Box>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

function CourseDetailsDialog({ dialog, fullScreen, onClose, onRetry }) {
  if (!dialog) return null;

  return (
    <Dialog
      open
      fullWidth
      fullScreen={fullScreen}
      maxWidth="sm"
      onClose={onClose}
      aria-labelledby="teacher-course-details-title"
    >
      <DialogTitle id="teacher-course-details-title" className={styles.dialogTitle}>
        <Box className={styles.dialogHeading}>
          <InfoOutlinedIcon color="primary" />
          <Box sx={{ minWidth: 0 }}>
            <Typography className={styles.dialogCode}>{dialog.course.code}</Typography>
            <Typography component="h2" className={styles.dialogName}>{dialog.course.name}</Typography>
          </Box>
        </Box>
        <IconButton aria-label="Close dialog" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {dialog.isLoading ? (
          <Box className={styles.dialogLoading} role="status">
            <CircularProgress size={32} aria-label="Loading course details" />
          </Box>
        ) : null}
        {dialog.errorMessage ? (
          <Alert
            severity="error"
            action={<Button color="inherit" onClick={onRetry}>Try again</Button>}
          >
            {dialog.errorMessage}
          </Alert>
        ) : null}
        {dialog.data ? (
          <>
            <Typography className={styles.dialogDescription}>
              {dialog.data.description || 'No course description is available.'}
            </Typography>
            <CourseChips course={dialog.data} />
            <CourseDetailsGrid courseDetails={dialog.data} />
            <Typography className={styles.dialogSectionTitle}>Enrolled students</Typography>
            <EnrolledStudentsList students={dialog.data.students} />
          </>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ minHeight: 44 }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

function EmptyCourses({ hasSearchTerm }) {
  return (
    <Box className={styles.empty}>
      <SearchOffIcon sx={{ fontSize: 48, color: '#d1d5db' }} />
      <Typography>
        {hasSearchTerm
          ? 'No courses match your search.'
          : 'No courses are assigned to your account yet.'}
      </Typography>
    </Box>
  );
}

export default function TeacherCourses() {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [viewMode, setViewMode] = useState('grid');
  const {
    courses,
    totalCourseCount,
    searchTerm,
    isLoading,
    errorMessage,
    updateSearchTerm,
    retryLoading,
    detailsDialog,
    openCourseDetails,
    retryCourseDetails,
    closeCourseDetails,
  } = useTeacherCourses();

  return (
    <Box className={styles.root}>
      <Box className={styles.pageHeader}>
        <Box>
          <Typography component="h1" className={styles.pageTitle}>My Courses</Typography>
          <Typography className={styles.pageSub}>
            Manage and monitor {totalCourseCount} assigned courses
          </Typography>
        </Box>
      </Box>

      {errorMessage ? (
        <Alert
          severity="error"
          action={<Button color="inherit" onClick={retryLoading}>Try again</Button>}
        >
          {errorMessage}
        </Alert>
      ) : null}

      <Box className={styles.toolbar}>
        <TextField
          size="small"
          placeholder="Search courses..."
          value={searchTerm}
          onChange={(event) => updateSearchTerm(event.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
            htmlInput: {
              'aria-label': 'Search courses',
              maxLength: 100,
            },
          }}
          sx={{ width: { xs: '100%', sm: 240 } }}
        />
        <Box className={styles.viewToggle}>
          <Tooltip title="Grid view">
            <IconButton
              aria-label="Grid view"
              className={`${styles.toggleBtn} ${viewMode === 'grid' ? styles.toggleBtnActive : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <GridViewIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="List view">
            <IconButton
              aria-label="List view"
              className={`${styles.toggleBtn} ${viewMode === 'list' ? styles.toggleBtnActive : ''}`}
              onClick={() => setViewMode('list')}
            >
              <ViewListIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {isLoading && courses.length > 0 ? <LinearProgress /> : null}

      {isLoading && courses.length === 0 ? (
        <Box className={styles.empty} role="status">
          <CircularProgress size={36} />
          <Typography>Loading your courses…</Typography>
        </Box>
      ) : courses.length === 0 ? (
        <EmptyCourses hasSearchTerm={Boolean(searchTerm.trim())} />
      ) : viewMode === 'grid' ? (
        <Box className={styles.grid}>
          {courses.map((course, courseIndex) => (
            <CourseCard
              key={course.id}
              course={course}
              palette={TEACHER_COURSE_PALETTES[
                courseIndex % TEACHER_COURSE_PALETTES.length
              ]}
              onOpenDetails={openCourseDetails}
              onTakeAttendance={(selectedCourse) => navigate(`/teacher/attendance?courseId=${selectedCourse.id}`)}
              onReviewExcuses={(selectedCourse) => navigate(`/teacher/excuses?courseId=${selectedCourse.id}`)}
            />
          ))}
        </Box>
      ) : (
        <CourseList courses={courses} />
      )}

      <CourseDetailsDialog
        dialog={detailsDialog}
        fullScreen={isMobile}
        onClose={closeCourseDetails}
        onRetry={retryCourseDetails}
      />
    </Box>
  );
}
