import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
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
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import { studentProfileStyles } from './StudentProfile.styles';

export function StudentProfileEditDialog({
  open,
  profileDraft,
  validationErrors,
  fieldLimits,
  isSaving,
  saveErrorMessage,
  onFieldChange,
  onClose,
  onSave,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  function handleSubmit(event) {
    event.preventDefault();
    onSave();
  }

  return (
    <Dialog
      open={open}
      fullScreen={isMobile}
      fullWidth
      maxWidth="sm"
      onClose={isSaving ? undefined : onClose}
      aria-labelledby="student-profile-edit-title"
    >
      <Box component="form" onSubmit={handleSubmit} sx={studentProfileStyles.dialogForm}>
        <DialogTitle id="student-profile-edit-title" sx={studentProfileStyles.dialogTitle}>
          <Box>
            <Typography component="span" variant="h6" fontWeight={800}>
              Edit Profile
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Update your personal and contact information.
            </Typography>
          </Box>
          <IconButton
            aria-label="Close profile editor"
            disabled={isSaving}
            onClick={onClose}
            sx={studentProfileStyles.dialogCloseButton}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={studentProfileStyles.dialogContent}>
          {saveErrorMessage ? <Alert severity="error">{saveErrorMessage}</Alert> : null}

          <TextField
            label="Full name"
            value={profileDraft.name}
            required
            autoFocus
            fullWidth
            autoComplete="name"
            error={Boolean(validationErrors.name)}
            helperText={validationErrors.name}
            onChange={(event) => onFieldChange('name', event.target.value)}
            slotProps={{ htmlInput: { maxLength: fieldLimits.name } }}
          />
          <TextField
            label="Email"
            type="email"
            value={profileDraft.email}
            required
            fullWidth
            autoComplete="email"
            error={Boolean(validationErrors.email)}
            helperText={validationErrors.email}
            onChange={(event) => onFieldChange('email', event.target.value)}
            slotProps={{ htmlInput: { maxLength: fieldLimits.email } }}
          />
          <TextField
            label="Phone number"
            type="tel"
            value={profileDraft.phoneNumber}
            fullWidth
            autoComplete="tel"
            error={Boolean(validationErrors.phoneNumber)}
            helperText={validationErrors.phoneNumber}
            onChange={(event) => onFieldChange('phoneNumber', event.target.value)}
            slotProps={{ htmlInput: { maxLength: fieldLimits.phoneNumber } }}
          />
          <TextField
            label="Grade"
            value={profileDraft.grade}
            fullWidth
            error={Boolean(validationErrors.grade)}
            helperText={validationErrors.grade}
            onChange={(event) => onFieldChange('grade', event.target.value)}
            slotProps={{ htmlInput: { maxLength: fieldLimits.grade } }}
          />
        </DialogContent>

        <DialogActions sx={studentProfileStyles.dialogActions}>
          <Button variant="outlined" disabled={isSaving} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSaving}
            startIcon={isSaving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
          >
            {isSaving ? 'Saving...' : 'Save Profile'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
