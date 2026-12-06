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
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import {
  ALLOWED_EXCUSE_FILE_EXTENSIONS,
  EXCUSE_FILE_INPUT_ACCEPT,
  EXCUSE_JUSTIFICATION_MAX_LENGTH,
  MAX_EXCUSE_FILES,
  MAX_EXCUSE_FILE_BYTES,
} from '@/constants/withdrawal';

function hasAllowedExtension(fileName) {
  const lowerCaseName = fileName.toLowerCase();
  return ALLOWED_EXCUSE_FILE_EXTENSIONS.some((extension) => lowerCaseName.endsWith(extension));
}

function validateExcuseDraft(justification, files) {
  const errors = {};
  const trimmedJustification = justification.trim();

  if (!trimmedJustification) {
    errors.justification = 'A written justification is required.';
  } else if (trimmedJustification.length > EXCUSE_JUSTIFICATION_MAX_LENGTH) {
    errors.justification = `The justification cannot exceed ${EXCUSE_JUSTIFICATION_MAX_LENGTH} characters.`;
  }

  if (files.length > MAX_EXCUSE_FILES) {
    errors.files = `Attach at most ${MAX_EXCUSE_FILES} documents.`;
  } else if (files.some(
    (file) => file.size === 0 || file.size > MAX_EXCUSE_FILE_BYTES || !hasAllowedExtension(file.name),
  )) {
    errors.files = 'Each document must be a non-empty PDF, PNG or JPG under 5 MB.';
  }

  return errors;
}

export function ExcuseSubmissionDialog({
  open,
  courseCode,
  courseName,
  absenceDate,
  isSubmitting,
  submitErrorMessage,
  onClose,
  onSubmit,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [justification, setJustification] = useState('');
  const [files, setFiles] = useState([]);
  const [validationErrors, setValidationErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const draftErrors = validateExcuseDraft(justification, files);
    if (Object.keys(draftErrors).length > 0) {
      setValidationErrors(draftErrors);
      return;
    }

    onSubmit({ justification: justification.trim(), files });
  }

  function handleFilesChange(fileList) {
    setFiles(Array.from(fileList ?? []));
    setValidationErrors((currentErrors) => {
      if (!currentErrors.files) {
        return currentErrors;
      }

      const nextErrors = { ...currentErrors };
      delete nextErrors.files;
      return nextErrors;
    });
  }

  function removeFile(fileIndex) {
    setFiles((currentFiles) => currentFiles.filter((_, index) => index !== fileIndex));
  }

  return (
    <Dialog
      open={open}
      fullWidth
      fullScreen={isMobile}
      maxWidth="sm"
      onClose={isSubmitting ? undefined : onClose}
      aria-labelledby="excuse-submission-title"
    >
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle
          id="excuse-submission-title"
          sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, pr: 1 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="overline" color="primary.main" fontWeight={800}>{courseCode}</Typography>
            <Typography variant="h6" fontWeight={800}>Submit an excuse</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Absence on {absenceDate} · {courseName}
            </Typography>
          </Box>
          <IconButton
            aria-label="Close excuse form"
            disabled={isSubmitting}
            onClick={onClose}
            sx={{ width: 44, height: 44, flexShrink: 0 }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {submitErrorMessage ? <Alert severity="error">{submitErrorMessage}</Alert> : null}

          <TextField
            label="Justification"
            value={justification}
            required
            fullWidth
            multiline
            minRows={4}
            autoFocus
            error={Boolean(validationErrors.justification)}
            helperText={validationErrors.justification
              ?? `${justification.length}/${EXCUSE_JUSTIFICATION_MAX_LENGTH} characters`}
            onChange={(event) => setJustification(event.target.value)}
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
                onChange={(event) => handleFilesChange(event.target.files)}
              />
            </Button>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
              PDF, PNG or JPG · up to {MAX_EXCUSE_FILES} files · 5 MB each
            </Typography>
            {validationErrors.files ? (
              <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5 }}>
                {validationErrors.files}
              </Typography>
            ) : null}
            {files.length > 0 ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                {files.map((file, fileIndex) => (
                  <Chip
                    key={`${file.name}-${file.size}-${fileIndex}`}
                    label={file.name}
                    variant="outlined"
                    onDelete={() => removeFile(fileIndex)}
                  />
                ))}
              </Box>
            ) : null}
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: { xs: 2, sm: 2.5 }, gap: 1, '& .MuiButton-root': { minHeight: 44 } }}>
          <Button variant="outlined" disabled={isSubmitting} onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting
              ? <CircularProgress size={18} color="inherit" />
              : <SendRoundedIcon />}
          >
            {isSubmitting ? 'Submitting…' : 'Submit excuse'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
