import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ClearIcon from '@mui/icons-material/Clear';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupsIcon from '@mui/icons-material/Groups';
import SchoolIcon from '@mui/icons-material/School';
import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import WarningIcon from '@mui/icons-material/Warning';
import {
  getAttendanceLevelPalette,
  TEACHER_AVATAR_PALETTES,
  TEACHER_COURSE_PALETTES,
} from '@/theme/theme';
import { useTeacherStudents } from './useTeacherStudents';
import styles from './TeacherStudents.module.css';

function getInitials(studentName) {
  const nameParts = studentName.trim().split(/\s+/).filter(Boolean);

  if (nameParts.length === 0) {
    return '?';
  }

  return nameParts
    .slice(0, 2)
    .map((namePart) => namePart.charAt(0).toUpperCase())
    .join('');
}

function AttendanceIndicator({ attendanceRate, attendanceRecords }) {
  const roundedAttendanceRate = Math.round(attendanceRate);
  const attendancePalette = getAttendanceLevelPalette(roundedAttendanceRate);
  const AttendanceIcon = roundedAttendanceRate >= 85
    ? CheckCircleIcon
    : roundedAttendanceRate >= 75
      ? WarningIcon
      : CancelIcon;

  return (
    <Box className={styles.attendanceCell}>
      <Chip
        size="small"
        icon={<AttendanceIcon />}
        label={`${roundedAttendanceRate}%`}
        aria-label={`${roundedAttendanceRate}% attendance from ${attendanceRecords} records`}
        sx={{
          alignSelf: 'flex-start',
          backgroundColor: attendancePalette.light,
          color: attendancePalette.main,
          fontWeight: 700,
          '& .MuiChip-icon': { color: attendancePalette.main },
        }}
      />
      <LinearProgress
        variant="determinate"
        value={roundedAttendanceRate}
        aria-hidden="true"
        sx={{
          width: 120,
          height: 5,
          borderRadius: 999,
          backgroundColor: '#e5e7eb',
          '& .MuiLinearProgress-bar': {
            borderRadius: 999,
            backgroundColor: attendancePalette.main,
          },
        }}
      />
    </Box>
  );
}

function CourseFilterButton({ course, palette, isSelected, onSelect }) {
  return (
    <Button
      size="small"
      variant={isSelected ? 'contained' : 'outlined'}
      startIcon={<SchoolIcon />}
      onClick={() => onSelect(course.id)}
      aria-pressed={isSelected}
      sx={{
        minHeight: 44,
        flexShrink: 0,
        borderRadius: 999,
        borderColor: palette.main,
        backgroundColor: isSelected ? palette.main : '#fff',
        color: isSelected ? '#fff' : palette.text,
        textTransform: 'none',
        whiteSpace: 'nowrap',
        '&:hover': {
          borderColor: palette.main,
          backgroundColor: isSelected ? palette.main : palette.light,
        },
      }}
    >
      {course.name}
      <Box
        component="span"
        className={styles.filterCount}
        sx={{
          backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.24)' : palette.light,
          color: isSelected ? '#fff' : palette.text,
        }}
      >
        {course.studentCount}
      </Box>
    </Button>
  );
}

function EmptyStudents({ hasFilters }) {
  return (
    <Box className={styles.emptyState}>
      <SearchOffIcon sx={{ fontSize: 56, color: '#d1d5db' }} />
      <Typography component="h2" className={styles.emptyTitle}>
        No students found
      </Typography>
      <Typography color="text.secondary">
        {hasFilters
          ? 'Try adjusting the course filter or your search term.'
          : 'No attendance records are available for your students yet.'}
      </Typography>
    </Box>
  );
}

export default function TeacherStudents() {
  const {
    students,
    courses,
    totalStudentCount,
    totalTeacherStudentCount,
    totalPages,
    selectedCourseId,
    searchTerm,
    currentPage,
    isLoading,
    hasLoaded,
    errorMessage,
    updateSearchTerm,
    updateSelectedCourseId,
    updateCurrentPage,
    retryLoading,
  } = useTeacherStudents();

  const coursePaletteById = new Map(
    courses.map((course, courseIndex) => [
      course.id,
      TEACHER_COURSE_PALETTES[courseIndex % TEACHER_COURSE_PALETTES.length],
    ]),
  );
  const selectedCourse = courses.find((course) => course.id === selectedCourseId);
  const selectedCoursePalette = selectedCourse
    ? coursePaletteById.get(selectedCourse.id)
    : null;
  const hasFilters = selectedCourseId !== null || searchTerm.trim().length > 0;

  return (
    <Box className={styles.root}>
      <Box className={styles.pageHeader}>
        <Box>
          <Typography component="h1" className={styles.pageTitle}>Students</Typography>
          <Typography color="text.secondary">
            Browse students enrolled in your courses
          </Typography>
        </Box>
        <Chip
          icon={<GroupsIcon />}
          label={`${totalStudentCount} student${totalStudentCount === 1 ? '' : 's'}`}
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 700 }}
        />
      </Box>

      {errorMessage ? (
        <Alert
          severity="error"
          action={<Button color="inherit" onClick={retryLoading}>Try again</Button>}
        >
          {errorMessage}
        </Alert>
      ) : null}

      <Box className={styles.courseStrip} aria-label="Filter students by course">
        <Button
          size="small"
          variant={selectedCourseId === null ? 'contained' : 'outlined'}
          startIcon={<DashboardIcon />}
          onClick={() => updateSelectedCourseId(null)}
          aria-pressed={selectedCourseId === null}
          sx={{
            minHeight: 44,
            flexShrink: 0,
            borderRadius: 999,
            textTransform: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          All Courses
          <Box component="span" className={styles.filterCount}>
            {totalTeacherStudentCount}
          </Box>
        </Button>
        {courses.map((course) => (
          <CourseFilterButton
            key={course.id}
            course={course}
            palette={coursePaletteById.get(course.id)}
            isSelected={selectedCourseId === course.id}
            onSelect={updateSelectedCourseId}
          />
        ))}
      </Box>

      {selectedCourse && selectedCoursePalette ? (
        <Paper
          elevation={0}
          className={styles.courseBanner}
          sx={{
            borderLeftColor: selectedCoursePalette.main,
            backgroundColor: selectedCoursePalette.light,
          }}
        >
          <Avatar sx={{ backgroundColor: selectedCoursePalette.main }}>
            <SchoolIcon />
          </Avatar>
          <Box>
            <Typography
              className={styles.bannerCode}
              sx={{ color: selectedCoursePalette.text }}
            >
              {selectedCourse.code}
            </Typography>
            <Typography className={styles.bannerName}>{selectedCourse.name}</Typography>
          </Box>
          <Chip
            label={`${totalStudentCount} enrolled`}
            sx={{
              marginLeft: 'auto',
              backgroundColor: selectedCoursePalette.main,
              color: '#fff',
              fontWeight: 700,
            }}
          />
        </Paper>
      ) : null}

      <TextField
        size="small"
        placeholder="Search by name, username, ID, or email..."
        value={searchTerm}
        onChange={(event) => updateSearchTerm(event.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: searchTerm ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Clear student search"
                  onClick={() => updateSearchTerm('')}
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          },
          htmlInput: {
            'aria-label': 'Search students',
            maxLength: 100,
          },
        }}
        sx={{ width: { xs: '100%', sm: 420 } }}
      />

      {isLoading && hasLoaded ? <LinearProgress /> : null}

      {isLoading && !hasLoaded ? (
        <Box className={styles.loadingState}>
          <CircularProgress aria-label="Loading students" />
        </Box>
      ) : null}

      {!isLoading && hasLoaded && students.length === 0 ? (
        <EmptyStudents hasFilters={hasFilters} />
      ) : null}

      {hasLoaded && students.length > 0 ? (
        <TableContainer component={Paper} className={styles.tableCard}>
          <Table sx={{ minWidth: 780 }} aria-label="Teacher student directory">
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Enrolled Courses</TableCell>
                <TableCell>Attendance</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((student, studentIndex) => {
                const avatarPalette = TEACHER_AVATAR_PALETTES[
                  studentIndex % TEACHER_AVATAR_PALETTES.length
                ];

                return (
                  <TableRow key={student.id} hover>
                    <TableCell>
                      <Box className={styles.studentCell}>
                        <Avatar
                          sx={{
                            backgroundColor: avatarPalette.background,
                            color: avatarPalette.text,
                            fontSize: '0.8rem',
                            fontWeight: 800,
                          }}
                        >
                          {getInitials(student.name)}
                        </Avatar>
                        <Box>
                          <Typography className={styles.studentName}>
                            {student.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {student.userName ? `@${student.userName}` : student.grade}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {student.email || 'No email available'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box className={styles.courseChips}>
                        {student.courses.map((course) => {
                          const coursePalette = coursePaletteById.get(course.id)
                            ?? TEACHER_COURSE_PALETTES[0];
                          const isHighlighted = selectedCourseId === course.id;

                          return (
                            <Chip
                              key={course.id}
                              size="small"
                              label={course.code}
                              title={course.name}
                              sx={{
                                backgroundColor: isHighlighted
                                  ? coursePalette.main
                                  : coursePalette.light,
                                color: isHighlighted ? '#fff' : coursePalette.text,
                                fontWeight: isHighlighted ? 800 : 600,
                              }}
                            />
                          );
                        })}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <AttendanceIndicator
                        attendanceRate={student.attendanceRate}
                        attendanceRecords={student.attendanceRecords}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : null}

      {totalPages > 1 ? (
        <Pagination
          className={styles.pagination}
          page={currentPage}
          count={totalPages}
          color="primary"
          shape="rounded"
          onChange={(_event, nextPage) => updateCurrentPage(nextPage)}
        />
      ) : null}
    </Box>
  );
}
