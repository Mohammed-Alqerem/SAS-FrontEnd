import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import ThumbDownRoundedIcon from '@mui/icons-material/ThumbDownRounded';
import ThumbUpRoundedIcon from '@mui/icons-material/ThumbUpRounded';
import { EXCUSE_STATUS, EXCUSE_STATUS_CHIP_COLOR } from '@/constants/withdrawal';
import { teacherExcuseReviewStyles } from './TeacherExcuseReview.styles';

const DECISION_NOTE_MAX_LENGTH = 2000;

function formatIsoDate(isoDate) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${isoDate}T00:00:00`));
}

function formatDateTime(dateTimeValue) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateTimeValue));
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

function DetailField({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" fontWeight={700}>{label}</Typography>
      <Typography variant="body2" fontWeight={600}>{value}</Typography>
    </Box>
  );
}

export function ExcuseDetailDialog({
  open,
  detail,
  isLoading,
  errorMessage,
  isDeciding,
  decisionErrorMessage,
  fullScreen,
  onClose,
  onRetry,
  onDecide,
  onDownloadDocument,
}) {
  const [decisionNote, setDecisionNote] = useState('');
  const isPending = detail?.status === EXCUSE_STATUS.PENDING;

  return (
    <Dialog
      open={open}
      fullWidth
      fullScreen={fullScreen}
      maxWidth="sm"
      onClose={isDeciding ? undefined : onClose}
      aria-labelledby="excuse-detail-title"
    >
      <DialogTitle id="excuse-detail-title" sx={teacherExcuseReviewStyles.dialogTitle}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight={800}>Excuse review</Typography>
          {detail ? (
            <Typography variant="body2" color="text.secondary">
              {detail.studentName} · {detail.courseCode}
            </Typography>
          ) : null}
        </Box>
        <IconButton
          aria-label="Close excuse review"
          disabled={isDeciding}
          onClick={onClose}
          sx={{ width: 44, height: 44, flexShrink: 0 }}
        >
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {isLoading ? (
          <Box sx={teacherExcuseReviewStyles.dialogLoading} role="status">
            <CircularProgress aria-label="Loading excuse" />
          </Box>
        ) : null}

        {errorMessage ? (
          <Alert
            severity="error"
            action={<Button color="inherit" onClick={onRetry}>Try again</Button>}
          >
            {errorMessage}
          </Alert>
        ) : null}

        {detail ? (
          <>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <Chip
                size="small"
                label={detail.status}
                color={EXCUSE_STATUS_CHIP_COLOR[detail.status] ?? 'default'}
              />
              {detail.enrollmentStatus === 'Withdrawn' ? (
                <Chip size="small" color="error" label="Withdrawn" />
              ) : null}
              <Typography variant="caption" color="text.secondary">
                Current unexcused absence: {Math.round(detail.currentAbsencePercentage * 10) / 10}%
              </Typography>
            </Box>

            <Box sx={teacherExcuseReviewStyles.detailGrid}>
              <DetailField label="Student" value={detail.studentName} />
              <DetailField label="Course" value={`${detail.courseCode} — ${detail.courseName}`} />
              <DetailField label="Absence date" value={formatIsoDate(detail.attendanceDate)} />
              <DetailField label="Submitted" value={formatDateTime(detail.submittedAtUtc)} />
            </Box>

            {detail.attendanceNotes ? (
              <DetailField label="Attendance notes" value={detail.attendanceNotes} />
            ) : null}

            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Justification
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 0.25 }}>
                {detail.justification}
              </Typography>
            </Box>

            {detail.documents.length > 0 ? (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  Documents
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
                  {detail.documents.map((excuseDocument) => (
                    <Button
                      key={excuseDocument.id}
                      size="small"
                      variant="outlined"
                      startIcon={<DownloadRoundedIcon />}
                      onClick={() => onDownloadDocument(excuseDocument)}
                    >
                      {excuseDocument.fileName} ({formatFileSize(excuseDocument.sizeBytes)})
                    </Button>
                  ))}
                </Box>
              </Box>
            ) : null}

            {isPending ? (
              <>
                {decisionErrorMessage ? <Alert severity="error">{decisionErrorMessage}</Alert> : null}
                <TextField
                  label="Decision note (optional)"
                  value={decisionNote}
                  fullWidth
                  multiline
                  minRows={2}
                  onChange={(event) => setDecisionNote(event.target.value)}
                  slotProps={{ htmlInput: { maxLength: DECISION_NOTE_MAX_LENGTH } }}
                />
              </>
            ) : (
              <Alert severity={detail.status === EXCUSE_STATUS.ACCEPTED ? 'success' : 'info'}>
                {detail.status}
                {detail.reviewedAtUtc ? ` on ${formatDateTime(detail.reviewedAtUtc)}` : ''}
                {detail.decisionNote ? ` — ${detail.decisionNote}` : ''}
              </Alert>
            )}
          </>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ p: { xs: 2, sm: 2.5 }, gap: 1, '& .MuiButton-root': { minHeight: 44 } }}>
        {detail && isPending ? (
          <>
            <Button
              variant="outlined"
              color="error"
              disabled={isDeciding}
              startIcon={isDeciding
                ? <CircularProgress size={18} color="inherit" />
                : <ThumbDownRoundedIcon />}
              onClick={() => onDecide({ decision: 'Reject', note: decisionNote })}
            >
              Reject
            </Button>
            <Button
              variant="contained"
              color="success"
              disabled={isDeciding}
              startIcon={isDeciding
                ? <CircularProgress size={18} color="inherit" />
                : <ThumbUpRoundedIcon />}
              onClick={() => onDecide({ decision: 'Accept', note: decisionNote })}
            >
              Accept
            </Button>
          </>
        ) : (
          <Button onClick={onClose}>Close</Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
