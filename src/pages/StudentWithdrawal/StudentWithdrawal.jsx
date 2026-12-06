import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import BlockRoundedIcon from '@mui/icons-material/BlockRounded';
import { useNavigate, useParams } from 'react-router-dom';
import { ABSENCE_THRESHOLD_PERCENT } from '@/constants/withdrawal';
import { ExcuseHistoryList } from './ExcuseHistoryList';
import { ExcuseSubmissionForm } from './ExcuseSubmissionForm';
import { studentWithdrawalStyles } from './StudentWithdrawal.styles';
import { useStudentWithdrawal } from './useStudentWithdrawal';

const COURSES_PATH = '/student/courses';

function formatDate(dateValue) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${dateValue}T00:00:00`));
}

function formatDateTime(dateTimeValue) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateTimeValue));
}

function formatPercent(percentValue) {
  return `${Math.round(percentValue * 10) / 10}%`;
}

function formatFileSize(byteCount) {
  if (byteCount < 1024) {
    return `${byteCount} B`;
  }

  if (byteCount < 1024 * 1024) {
    return `${Math.round(byteCount / 1024)} KB`;
  }

  return `${Math.round((byteCount / (1024 * 1024)) * 10) / 10} MB`;
}

function SummaryStat({ label, value, hint }) {
  return (
    <Box sx={studentWithdrawalStyles.statItem}>
      <Typography variant="h6" fontWeight={800}>{value}</Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {label}
      </Typography>
      {hint ? (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
          {hint}
        </Typography>
      ) : null}
    </Box>
  );
}

export default function StudentWithdrawal() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    withdrawalCase,
    isLoading,
    errorMessage,
    isNotWithdrawn,
    draft,
    formErrors,
    isSubmitting,
    submitErrorMessage,
    successMessage,
    downloadErrorMessage,
    selectAbsence,
    changeJustification,
    changeFiles,
    removeFile,
    submitExcuse,
    downloadDocument,
    retryLoading,
    clearSuccessMessage,
    clearDownloadError,
  } = useStudentWithdrawal(courseId);

  return (
    <Box sx={studentWithdrawalStyles.root}>
      <Box sx={studentWithdrawalStyles.pageHeader}>
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate(COURSES_PATH)}
          sx={studentWithdrawalStyles.backButton}
        >
          Back to my courses
        </Button>
        <Typography component="h1" variant="h5" sx={studentWithdrawalStyles.pageTitle}>
          Course Withdrawal
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Review why you were withdrawn from this course and submit an excuse for the assigned
          instructor to consider.
        </Typography>
      </Box>

      {errorMessage ? (
        <Alert
          severity="error"
          action={<Button color="inherit" onClick={retryLoading}>Try again</Button>}
        >
          {errorMessage}
        </Alert>
      ) : null}

      {isLoading ? (
        <Box sx={studentWithdrawalStyles.loadingState} role="status">
          <CircularProgress aria-label="Loading withdrawal details" />
        </Box>
      ) : null}

      {!isLoading && isNotWithdrawn ? (
        <Card elevation={0} sx={studentWithdrawalStyles.sectionCard}>
          <Box sx={studentWithdrawalStyles.emptyState}>
            <BlockRoundedIcon sx={{ color: 'text.disabled', fontSize: 48 }} />
            <Typography variant="h6" fontWeight={800}>No active withdrawal</Typography>
            <Typography variant="body2" color="text.secondary">
              You are not currently withdrawn from this course, so there is nothing to excuse.
            </Typography>
            <Button variant="contained" onClick={() => navigate(COURSES_PATH)}>
              Return to my courses
            </Button>
          </Box>
        </Card>
      ) : null}

      {!isLoading && withdrawalCase ? (
        <>
          <Card elevation={0} sx={studentWithdrawalStyles.summaryCard}>
            <Box sx={studentWithdrawalStyles.summaryHeading}>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="overline" color="primary.main" fontWeight={800}>
                  {withdrawalCase.courseCode}
                </Typography>
                <Typography variant="h6" fontWeight={800}>{withdrawalCase.courseName}</Typography>
              </Box>
              <Chip label="Withdrawn" color="error" />
            </Box>

            <Typography variant="body2" color="text.secondary">
              Withdrawal opened on {formatDateTime(withdrawalCase.openedAtUtc)}. A student is
              withdrawn once unexcused absence reaches {ABSENCE_THRESHOLD_PERCENT}% of held
              sessions.
            </Typography>

            <Box sx={studentWithdrawalStyles.statGrid}>
              <SummaryStat
                label="Absence when withdrawn"
                value={formatPercent(withdrawalCase.absencePercentageAtOpen)}
                hint={`${withdrawalCase.absentSessionsAtOpen} of ${withdrawalCase.heldSessionsAtOpen} sessions`}
              />
              <SummaryStat
                label="Current unexcused absence"
                value={formatPercent(withdrawalCase.currentAbsencePercentage)}
                hint={`${withdrawalCase.currentUnexcusedAbsences} of ${withdrawalCase.currentHeldSessions} sessions`}
              />
              <SummaryStat
                label="Reinstatement threshold"
                value={`< ${ABSENCE_THRESHOLD_PERCENT}%`}
                hint="Absence must fall below this after an excuse is accepted"
              />
            </Box>
          </Card>

          <Card elevation={0} sx={studentWithdrawalStyles.sectionCard}>
            <Typography variant="subtitle1" fontWeight={800}>Submit an excuse</Typography>
            <ExcuseSubmissionForm
              canSubmitExcuse={withdrawalCase.canSubmitExcuse}
              excusableAbsences={withdrawalCase.excusableAbsences}
              draft={draft}
              formErrors={formErrors}
              isSubmitting={isSubmitting}
              submitErrorMessage={submitErrorMessage}
              formatDate={formatDate}
              onSelectAbsence={selectAbsence}
              onJustificationChange={changeJustification}
              onFilesChange={changeFiles}
              onRemoveFile={removeFile}
              onSubmit={submitExcuse}
            />
          </Card>

          <Card elevation={0} sx={studentWithdrawalStyles.sectionCard}>
            <Typography variant="subtitle1" fontWeight={800}>Excuse history</Typography>
            <ExcuseHistoryList
              excuses={withdrawalCase.excuses}
              formatDate={formatDate}
              formatDateTime={formatDateTime}
              formatFileSize={formatFileSize}
              onDownloadDocument={downloadDocument}
            />
          </Card>
        </>
      ) : null}

      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={4000}
        onClose={clearSuccessMessage}
        message={successMessage}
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
