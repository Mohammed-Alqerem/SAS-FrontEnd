import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { useSearchParams } from 'react-router-dom';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import InboxRoundedIcon from '@mui/icons-material/InboxRounded';
import { EXCUSE_STATUS_CHIP_COLOR } from '@/constants/withdrawal';
import { useTeacherCourseOptions } from '@/hooks/useTeacherCourseOptions';
import { ExcuseDetailDialog } from './ExcuseDetailDialog';
import { teacherExcuseReviewStyles } from './TeacherExcuseReview.styles';
import { useTeacherExcuseReview } from './useTeacherExcuseReview';

function formatAbsenceDate(isoDate) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${isoDate}T00:00:00`));
}

export default function TeacherExcuseReview() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [searchParams] = useSearchParams();
  const {
    courseOptions,
    isCourseOptionsLoading,
    courseOptionsErrorMessage,
  } = useTeacherCourseOptions();
  const {
    statusFilters,
    selectedCourseId,
    statusFilter,
    excuses,
    isLoading,
    errorMessage,
    selectedExcuseId,
    detail,
    isDetailLoading,
    detailErrorMessage,
    isDeciding,
    decisionErrorMessage,
    decisionMessage,
    downloadErrorMessage,
    selectCourse,
    selectStatus,
    retryLoading,
    retryDetail,
    openDetail,
    closeDetail,
    decide,
    downloadDocument,
    clearDecisionMessage,
    clearDownloadError,
  } = useTeacherExcuseReview(searchParams.get('courseId'));

  const showList = selectedCourseId && !isLoading && !errorMessage;

  return (
    <Box sx={teacherExcuseReviewStyles.root}>
      <Box>
        <Typography component="h1" variant="h5" sx={teacherExcuseReviewStyles.pageTitle}>
          Excuse Requests
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Review absence excuses your students submitted. Accepting one excuses that absence and
          recalculates the student&apos;s attendance.
        </Typography>
      </Box>

      {courseOptionsErrorMessage ? (
        <Alert severity="error">{courseOptionsErrorMessage}</Alert>
      ) : null}

      <Box sx={teacherExcuseReviewStyles.toolbar}>
        <TextField
          select
          label="Course"
          value={selectedCourseId}
          disabled={isCourseOptionsLoading}
          onChange={(event) => selectCourse(event.target.value)}
          sx={teacherExcuseReviewStyles.toolbarField}
        >
          {courseOptions.map((course) => (
            <MenuItem key={course.id} value={String(course.id)}>
              {course.code} — {course.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Status"
          value={statusFilter}
          onChange={(event) => selectStatus(event.target.value)}
          sx={teacherExcuseReviewStyles.toolbarField}
        >
          {statusFilters.map((status) => (
            <MenuItem key={status} value={status}>{status}</MenuItem>
          ))}
        </TextField>
      </Box>

      {errorMessage ? (
        <Alert
          severity="error"
          action={<Button color="inherit" onClick={retryLoading}>Try again</Button>}
        >
          {errorMessage}
        </Alert>
      ) : null}

      {!selectedCourseId ? (
        <Box sx={teacherExcuseReviewStyles.promptState}>
          <FactCheckRoundedIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
          <Typography variant="h6" fontWeight={800}>Choose a course</Typography>
          <Typography variant="body2" color="text.secondary">
            Excuse requests for that course appear here.
          </Typography>
        </Box>
      ) : null}

      {selectedCourseId && isLoading ? (
        <Box sx={teacherExcuseReviewStyles.loadingState} role="status">
          <CircularProgress aria-label="Loading excuse requests" />
        </Box>
      ) : null}

      {showList && excuses.length === 0 ? (
        <Box sx={teacherExcuseReviewStyles.promptState}>
          <InboxRoundedIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
          <Typography variant="h6" fontWeight={800}>Nothing to review</Typography>
          <Typography variant="body2" color="text.secondary">
            {statusFilter === 'All'
              ? 'No excuse requests for this course.'
              : `No ${statusFilter.toLowerCase()} excuse requests for this course.`}
          </Typography>
        </Box>
      ) : null}

      {showList && excuses.length > 0 ? (
        <Card elevation={0} sx={teacherExcuseReviewStyles.listCard}>
          {excuses.map((excuse) => (
            <ButtonBase
              key={excuse.id}
              sx={teacherExcuseReviewStyles.listRow}
              onClick={() => openDetail(excuse.id)}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" fontWeight={700} noWrap>{excuse.studentName}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {excuse.courseCode} · absence {formatAbsenceDate(excuse.attendanceDate)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                {excuse.documentCount > 0 ? (
                  <Chip
                    size="small"
                    variant="outlined"
                    icon={<AttachFileRoundedIcon />}
                    label={excuse.documentCount}
                  />
                ) : null}
                <Chip
                  size="small"
                  label={excuse.status}
                  color={EXCUSE_STATUS_CHIP_COLOR[excuse.status] ?? 'default'}
                />
              </Box>
            </ButtonBase>
          ))}
        </Card>
      ) : null}

      <ExcuseDetailDialog
        key={selectedExcuseId ?? 'none'}
        open={Boolean(selectedExcuseId)}
        detail={detail}
        isLoading={isDetailLoading}
        errorMessage={detailErrorMessage}
        isDeciding={isDeciding}
        decisionErrorMessage={decisionErrorMessage}
        fullScreen={isMobile}
        onClose={closeDetail}
        onRetry={retryDetail}
        onDecide={decide}
        onDownloadDocument={downloadDocument}
      />

      <Snackbar
        open={Boolean(decisionMessage)}
        autoHideDuration={5000}
        onClose={clearDecisionMessage}
        message={decisionMessage}
      />
      <Snackbar
        open={Boolean(downloadErrorMessage)}
        autoHideDuration={5000}
        onClose={clearDownloadError}
        message={downloadErrorMessage}
      />
    </Box>
  );
}
