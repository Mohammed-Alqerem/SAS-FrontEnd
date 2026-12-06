import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import {
  EXCUSE_FILE_INPUT_ACCEPT,
  EXCUSE_JUSTIFICATION_MAX_LENGTH,
  MAX_EXCUSE_FILES,
} from '@/constants/withdrawal';
import { studentWithdrawalStyles } from './StudentWithdrawal.styles';

function describeAbsence(absence, formatDate) {
  const formattedDate = formatDate(absence.date);
  return absence.notes ? `${formattedDate} — ${absence.notes}` : formattedDate;
}

export function ExcuseSubmissionForm({
  canSubmitExcuse,
  excusableAbsences,
  draft,
  formErrors,
  isSubmitting,
  submitErrorMessage,
  formatDate,
  onSelectAbsence,
  onJustificationChange,
  onFilesChange,
  onRemoveFile,
  onSubmit,
}) {
  function handleSubmit(event) {
    event.preventDefault();
    onSubmit();
  }

  if (!canSubmitExcuse) {
    return (
      <Alert severity="info">
        An excuse for this withdrawal case is already under review. You can submit another one
        once it has been decided.
      </Alert>
    );
  }

  if (excusableAbsences.length === 0) {
    return (
      <Alert severity="info">
        Every recorded absence for this course already has an excuse, so there is nothing left to
        submit.
      </Alert>
    );
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={studentWithdrawalStyles.form} noValidate>
      {submitErrorMessage ? <Alert severity="error">{submitErrorMessage}</Alert> : null}

      <TextField
        select
        label="Absence to excuse"
        value={draft.selectedAttendanceId}
        required
        fullWidth
        error={Boolean(formErrors.attendance)}
        helperText={formErrors.attendance}
        onChange={(event) => onSelectAbsence(event.target.value)}
      >
        {excusableAbsences.map((absence) => (
          <MenuItem key={absence.attendanceId} value={String(absence.attendanceId)}>
            {describeAbsence(absence, formatDate)}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Justification"
        value={draft.justification}
        required
        fullWidth
        multiline
        minRows={4}
        error={Boolean(formErrors.justification)}
        helperText={formErrors.justification
          ?? `${draft.justification.length}/${EXCUSE_JUSTIFICATION_MAX_LENGTH} characters`}
        onChange={(event) => onJustificationChange(event.target.value)}
        slotProps={{ htmlInput: { maxLength: EXCUSE_JUSTIFICATION_MAX_LENGTH } }}
      />

      <Box>
        <Button
          component="label"
          variant="outlined"
          startIcon={<AttachFileRoundedIcon />}
          sx={{ minHeight: 44 }}
        >
          Add documents
          <input
            type="file"
            hidden
            multiple
            accept={EXCUSE_FILE_INPUT_ACCEPT}
            onChange={(event) => onFilesChange(event.target.files)}
          />
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
          PDF, PNG or JPG · up to {MAX_EXCUSE_FILES} files · 5 MB each
        </Typography>
        {formErrors.files ? (
          <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5 }}>
            {formErrors.files}
          </Typography>
        ) : null}
        {draft.files.length > 0 ? (
          <Box sx={{ ...studentWithdrawalStyles.fileList, mt: 1 }}>
            {draft.files.map((file, fileIndex) => (
              <Chip
                key={`${file.name}-${file.size}-${fileIndex}`}
                label={file.name}
                variant="outlined"
                onDelete={() => onRemoveFile(fileIndex)}
              />
            ))}
          </Box>
        ) : null}
      </Box>

      <Button
        type="submit"
        variant="contained"
        disabled={isSubmitting}
        startIcon={isSubmitting
          ? <CircularProgress size={18} color="inherit" />
          : <SendRoundedIcon />}
        sx={{ minHeight: 44, alignSelf: 'flex-start' }}
      >
        {isSubmitting ? 'Submitting…' : 'Submit excuse'}
      </Button>
    </Box>
  );
}
