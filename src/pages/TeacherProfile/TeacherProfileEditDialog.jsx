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
import { teacherProfileStyles } from './TeacherProfile.styles';

function getCharacterCountHelper(value, maximumLength) {
  return `${value.length}/${maximumLength} characters`;
}

export function TeacherProfileEditDialog({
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

  function handleClose() {
    if (!isSaving) {
      onClose();
    }
  }

  return (
    <Dialog
      open={open}
      fullScreen={isMobile}
      fullWidth
      maxWidth="md"
      onClose={handleClose}
      aria-labelledby="teacher-profile-edit-title"
    >
      <Box component="form" onSubmit={handleSubmit} sx={teacherProfileStyles.dialogForm}>
        <DialogTitle id="teacher-profile-edit-title" sx={teacherProfileStyles.dialogTitle}>
          <Box>
            <Typography component="span" variant="h6" fontWeight={800}>
              Edit Profile
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Update your personal, professional, and contact information.
            </Typography>
          </Box>
          <IconButton
            aria-label="Close profile editor"
            disabled={isSaving}
            onClick={handleClose}
            sx={teacherProfileStyles.dialogCloseButton}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={teacherProfileStyles.dialogContent}>
          {saveErrorMessage ? <Alert severity="error">{saveErrorMessage}</Alert> : null}

          <Box sx={teacherProfileStyles.dialogSection}>
            <Typography variant="subtitle2" fontWeight={800}>
              Professional information
            </Typography>
            <Box sx={teacherProfileStyles.dialogGrid}>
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
                label="Professional title"
                value={profileDraft.professionalTitle}
                fullWidth
                autoComplete="organization-title"
                error={Boolean(validationErrors.professionalTitle)}
                helperText={validationErrors.professionalTitle}
                onChange={(event) => onFieldChange('professionalTitle', event.target.value)}
                slotProps={{ htmlInput: { maxLength: fieldLimits.professionalTitle } }}
              />
              <TextField
                label="Department"
                value={profileDraft.department}
                fullWidth
                error={Boolean(validationErrors.department)}
                helperText={validationErrors.department}
                onChange={(event) => onFieldChange('department', event.target.value)}
                slotProps={{ htmlInput: { maxLength: fieldLimits.department } }}
              />
            </Box>
          </Box>

          <Box sx={teacherProfileStyles.dialogSection}>
            <Typography variant="subtitle2" fontWeight={800}>
              Contact and availability
            </Typography>
            <Box sx={teacherProfileStyles.dialogGrid}>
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
                label="Office location"
                value={profileDraft.officeLocation}
                fullWidth
                error={Boolean(validationErrors.officeLocation)}
                helperText={validationErrors.officeLocation}
                onChange={(event) => onFieldChange('officeLocation', event.target.value)}
                slotProps={{ htmlInput: { maxLength: fieldLimits.officeLocation } }}
              />
              <TextField
                label="Office hours"
                value={profileDraft.officeHours}
                fullWidth
                error={Boolean(validationErrors.officeHours)}
                helperText={validationErrors.officeHours}
                onChange={(event) => onFieldChange('officeHours', event.target.value)}
                slotProps={{ htmlInput: { maxLength: fieldLimits.officeHours } }}
              />
            </Box>
          </Box>

          <Box sx={teacherProfileStyles.dialogSection}>
            <Typography variant="subtitle2" fontWeight={800}>
              About and expertise
            </Typography>
            <Box sx={teacherProfileStyles.dialogGrid}>
              <TextField
                label="Areas of expertise"
                value={profileDraft.expertise}
                fullWidth
                multiline
                minRows={2}
                error={Boolean(validationErrors.expertise)}
                helperText={validationErrors.expertise || 'Separate each area with a comma.'}
                onChange={(event) => onFieldChange('expertise', event.target.value)}
                sx={teacherProfileStyles.dialogFullWidthField}
              />
              <TextField
                label="Biography"
                value={profileDraft.bio}
                fullWidth
                multiline
                minRows={5}
                error={Boolean(validationErrors.bio)}
                helperText={validationErrors.bio || getCharacterCountHelper(
                  profileDraft.bio,
                  fieldLimits.bio,
                )}
                onChange={(event) => onFieldChange('bio', event.target.value)}
                slotProps={{ htmlInput: { maxLength: fieldLimits.bio } }}
                sx={teacherProfileStyles.dialogFullWidthField}
              />
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={teacherProfileStyles.dialogActions}>
          <Button variant="outlined" disabled={isSaving} onClick={handleClose}>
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
