import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import GroupsIcon from '@mui/icons-material/Groups';
import InsightsIcon from '@mui/icons-material/Insights';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Link as RouterLink } from 'react-router-dom';
import {
  getAttendanceLevelPalette,
  TEACHER_AVATAR_PALETTES,
  TEACHER_COURSE_PALETTES,
} from '@/theme/theme';
import { teacherDashboardStyles } from './TeacherDashboard.styles';
import { useTeacherDashboard } from './useTeacherDashboard';

const atRiskPalette = getAttendanceLevelPalette(0);
const dashboardStatisticPalettes = Object.freeze({
  students: TEACHER_COURSE_PALETTES[1],
  attendance: TEACHER_COURSE_PALETTES[3],
  sessions: TEACHER_COURSE_PALETTES[5],
});

function getStudentInitials(studentName) {
  const studentNameParts = studentName.trim().split(/\s+/).filter(Boolean);

  if (studentNameParts.length === 0) {
    return '?';
  }

  return studentNameParts
    .slice(0, 2)
    .map((studentNamePart) => studentNamePart.charAt(0).toUpperCase())
    .join('');
}

function StatisticCard({ icon, label, value, description, color, backgroundColor }) {
  return (
    <Card elevation={0} sx={teacherDashboardStyles.statisticCard}>
      <CardContent sx={teacherDashboardStyles.statisticContent}>
        <Box
          sx={{
            ...teacherDashboardStyles.statisticIcon,
            backgroundColor,
            color,
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography
            variant="h5"
            sx={{ color, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.5px' }}
          >
            {value}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, mt: 0.25 }}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {description}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

function EmptyAtRiskStudents({ selectedCourseName }) {
  return (
    <Box sx={teacherDashboardStyles.emptyState}>
      <SearchOffIcon sx={{ color: 'text.disabled', fontSize: 52 }} />
      <Typography variant="subtitle1" fontWeight={700}>No at-risk students</Typography>
      <Typography variant="body2" color="text.secondary">
        {selectedCourseName
          ? `${selectedCourseName} has no students below the attendance threshold.`
          : 'None of your students are below the attendance threshold.'}
      </Typography>
    </Box>
  );
}

export default function TeacherDashboard() {
  const {
    courses,
    summary,
    atRiskStudents,
    atRiskStudentCount,
    totalPages,
    atRiskAttendanceThreshold,
    selectedCourseId,
    currentPage,
    isLoading,
    hasLoaded,
    errorMessage,
    updateSelectedCourseId,
    updateCurrentPage,
    retryLoading,
    isExporting,
    exportErrorMessage,
    exportReport,
    pendingExcuseCount,
  } = useTeacherDashboard();

  const coursePaletteById = new Map(
    courses.map((course, courseIndex) => [
      course.id,
      TEACHER_COURSE_PALETTES[courseIndex % TEACHER_COURSE_PALETTES.length],
    ]),
  );
  const selectedCourse = courses.find((course) => course.id === selectedCourseId);
  const statistics = [
    {
      icon: <GroupsIcon />,
      label: 'Total Students',
      value: summary.totalStudents,
      description: selectedCourse ? `in ${selectedCourse.code}` : 'across all courses',
      color: dashboardStatisticPalettes.students.main,
      backgroundColor: dashboardStatisticPalettes.students.light,
    },
    {
      icon: <FactCheckIcon />,
      label: 'Average Attendance',
      value: `${Math.round(summary.averageAttendanceRate)}%`,
      description: 'from recorded sessions',
      color: dashboardStatisticPalettes.attendance.main,
      backgroundColor: dashboardStatisticPalettes.attendance.light,
    },
    {
      icon: <WarningAmberIcon />,
      label: 'At-Risk Students',
      value: summary.atRiskStudentCount,
      description: `below ${atRiskAttendanceThreshold}% attendance`,
      color: atRiskPalette.main,
      backgroundColor: atRiskPalette.light,
    },
    {
      icon: <CalendarMonthIcon />,
      label: 'Total Sessions',
      value: summary.totalSessions,
      description: 'recorded course meetings',
      color: dashboardStatisticPalettes.sessions.main,
      backgroundColor: dashboardStatisticPalettes.sessions.light,
    },
  ];

  return (
    <Box sx={teacherDashboardStyles.root}>
      <Box sx={teacherDashboardStyles.pageHeader}>
        <Box>
          <Typography component="h1" variant="h5" sx={teacherDashboardStyles.pageTitle}>
            Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Analytics and key insights across your courses
          </Typography>
        </Box>

        <Box sx={teacherDashboardStyles.headerActions}>
          <FormControl size="small" sx={teacherDashboardStyles.courseSelect}>
            <InputLabel id="teacher-dashboard-course-label">Course</InputLabel>
            <Select
              labelId="teacher-dashboard-course-label"
              value={selectedCourseId ?? ''}
              label="Course"
              onChange={(event) => updateSelectedCourseId(
                event.target.value === '' ? null : Number(event.target.value),
              )}
            >
              <MenuItem value="">All Courses</MenuItem>
              {courses.map((course) => (
                <MenuItem key={course.id} value={course.id}>
                  {course.code} – {course.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            startIcon={isExporting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <FileDownloadIcon />
            )}
            onClick={exportReport}
            disabled={!hasLoaded || isExporting}
            sx={teacherDashboardStyles.exportButton}
          >
            Export as Excel
          </Button>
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

      {exportErrorMessage ? (
        <Alert severity="error">{exportErrorMessage}</Alert>
      ) : null}

      {isLoading && hasLoaded ? <LinearProgress /> : null}

      {isLoading && !hasLoaded ? (
        <Box sx={teacherDashboardStyles.loadingState}>
          <CircularProgress aria-label="Loading teacher dashboard" />
        </Box>
      ) : null}

      {hasLoaded ? (
        <>
          {pendingExcuseCount > 0 ? (
            <Alert
              severity="info"
              action={(
                <Button color="inherit" size="small" component={RouterLink} to="/teacher/excuses">
                  Review
                </Button>
              )}
            >
              {pendingExcuseCount} pending excuse request{pendingExcuseCount === 1 ? '' : 's'} across
              your courses.
            </Alert>
          ) : null}

          <Box sx={teacherDashboardStyles.statisticsGrid}>
            {statistics.map((statistic) => (
              <StatisticCard key={statistic.label} {...statistic} />
            ))}
          </Box>

          <Card elevation={0}>
            <CardContent sx={teacherDashboardStyles.reportCardContent}>
              <Box sx={teacherDashboardStyles.reportCardHeader}>
                <InsightsIcon sx={{ color: atRiskPalette.main }} />
                <Typography variant="subtitle1" sx={{ color: 'text.primary', fontWeight: 700 }}>
                  Students Needing Attention
                </Typography>
                <Chip
                  label={`Below ${atRiskAttendanceThreshold}%`}
                  size="small"
                  sx={{
                    ml: { sm: 'auto' },
                    backgroundColor: atRiskPalette.light,
                    color: atRiskPalette.main,
                    border: `1px solid ${atRiskPalette.main}33`,
                  }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                {atRiskStudentCount} student-course record{atRiskStudentCount === 1 ? '' : 's'} require attention
              </Typography>

              {atRiskStudents.length > 0 ? (
                <TableContainer component={Paper} elevation={0} variant="outlined">
                  <Table size="small" sx={{ minWidth: 760 }} aria-label="Students needing attention">
                    <TableHead>
                      <TableRow>
                        <TableCell>Student</TableCell>
                        <TableCell>Username</TableCell>
                        <TableCell>Course</TableCell>
                        <TableCell>Attendance</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {atRiskStudents.map((student, studentIndex) => {
                        const coursePalette = coursePaletteById.get(student.courseId)
                          ?? TEACHER_COURSE_PALETTES[0];
                        const avatarPalette = TEACHER_AVATAR_PALETTES[
                          studentIndex % TEACHER_AVATAR_PALETTES.length
                        ];
                        const roundedAttendanceRate = Math.round(student.attendanceRate);

                        return (
                          <TableRow key={`${student.id}-${student.courseId}`} hover>
                            <TableCell>
                              <Box sx={teacherDashboardStyles.studentCell}>
                                <Avatar
                                  sx={{
                                    width: 34,
                                    height: 34,
                                    backgroundColor: avatarPalette.background,
                                    color: avatarPalette.text,
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                  }}
                                >
                                  {getStudentInitials(student.name)}
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" fontWeight={600}>
                                    {student.name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {student.presentRecords}/{student.attendanceRecords} present
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="caption" color="text.secondary">
                                {student.userName ? `@${student.userName}` : 'Unavailable'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={student.courseCode}
                                title={student.courseName}
                                size="small"
                                sx={{
                                  backgroundColor: coursePalette.light,
                                  color: coursePalette.text,
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Box sx={teacherDashboardStyles.attendanceCell}>
                                <LinearProgress
                                  variant="determinate"
                                  value={roundedAttendanceRate}
                                  sx={{
                                    flex: 1,
                                    height: 6,
                                    borderRadius: 999,
                                    backgroundColor: atRiskPalette.light,
                                    '& .MuiLinearProgress-bar': {
                                      backgroundColor: atRiskPalette.main,
                                      borderRadius: 999,
                                    },
                                  }}
                                />
                                <Typography
                                  variant="body2"
                                  sx={{ color: atRiskPalette.main, fontWeight: 700, minWidth: 36 }}
                                >
                                  {roundedAttendanceRate}%
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label="At Risk"
                                size="small"
                                sx={{
                                  backgroundColor: atRiskPalette.light,
                                  color: atRiskPalette.main,
                                  border: `1px solid ${atRiskPalette.main}33`,
                                }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <EmptyAtRiskStudents selectedCourseName={selectedCourse?.name} />
              )}

              {totalPages > 1 ? (
                <Box sx={teacherDashboardStyles.pagination}>
                  <Pagination
                    page={currentPage}
                    count={totalPages}
                    color="primary"
                    shape="rounded"
                    onChange={(_event, nextPage) => updateCurrentPage(nextPage)}
                  />
                </Box>
              ) : null}
            </CardContent>
          </Card>
        </>
      ) : null}
    </Box>
  );
}
