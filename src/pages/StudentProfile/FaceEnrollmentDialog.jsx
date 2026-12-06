import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import CameraAltRoundedIcon from '@mui/icons-material/CameraAltRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import UploadRoundedIcon from '@mui/icons-material/UploadRounded';
import { CameraCapture } from '@/components/CameraCapture/CameraCapture';
import { FACE_IMAGE_INPUT_ACCEPT } from '@/constants/attendance';

export function FaceEnrollmentDialog({
  open,
  isEnrolled,
  isSubmitting,
  submitErrorMessage,
  onClose,
  onSubmit,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [captureMode, setCaptureMode] = useState('camera');
  const [previewUrl, setPreviewUrl] = useState('');
  const [pendingPhoto, setPendingPhoto] = useState(null);

  function resetSelection() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl('');
    setPendingPhoto(null);
  }

  function handleDialogClose() {
    resetSelection();
    setCaptureMode('camera');
    onClose();
  }

  function handleCameraCapture(dataUri) {
    setPendingPhoto(dataUri);
    setPreviewUrl(dataUri);
  }

  function handleFileSelected(event) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) {
      return;
    }

    setPendingPhoto(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  }

  function handleUseThisPhoto() {
    onSubmit(pendingPhoto);
  }

  return (
    <Dialog
      open={open}
      fullWidth
      fullScreen={isMobile}
      maxWidth="xs"
      onClose={isSubmitting ? undefined : handleDialogClose}
      aria-labelledby="face-enrollment-title"
      slotProps={{ transition: { onExited: resetSelection } }}
    >
      <DialogTitle
        id="face-enrollment-title"
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, pr: 1 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight={800}>
            {isEnrolled ? 'Update profile photo' : 'Add a profile photo'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Used to verify your identity before scanning attendance QR codes.
          </Typography>
        </Box>
        <IconButton
          aria-label="Close"
          disabled={isSubmitting}
          onClick={handleDialogClose}
          sx={{ width: 44, height: 44, flexShrink: 0 }}
        >
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' }}>
        {submitErrorMessage ? <Alert severity="error" sx={{ width: '100%' }}>{submitErrorMessage}</Alert> : null}

        {previewUrl ? (
          <>
            <Avatar
              src={previewUrl}
              variant="rounded"
              sx={{ width: 220, height: 220, borderRadius: 3 }}
            />
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<ReplayRoundedIcon />}
                disabled={isSubmitting}
                onClick={resetSelection}
              >
                Choose a different photo
              </Button>
            </Box>
          </>
        ) : (
          <>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={captureMode}
              onChange={(_event, nextMode) => nextMode && setCaptureMode(nextMode)}
              aria-label="Photo source"
            >
              <ToggleButton value="camera" sx={{ px: 2 }}>
                <CameraAltRoundedIcon fontSize="small" sx={{ mr: 0.75 }} />
                Camera
              </ToggleButton>
              <ToggleButton value="upload" sx={{ px: 2 }}>
                <UploadRoundedIcon fontSize="small" sx={{ mr: 0.75 }} />
                Upload
              </ToggleButton>
            </ToggleButtonGroup>

            {captureMode === 'camera' ? (
              <CameraCapture onCapture={handleCameraCapture} />
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 3 }}>
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<UploadRoundedIcon />}
                  sx={{ minHeight: 44 }}
                >
                  Choose a photo
                  <input
                    type="file"
                    hidden
                    accept={FACE_IMAGE_INPUT_ACCEPT}
                    onChange={handleFileSelected}
                  />
                </Button>
                <Typography variant="caption" color="text.secondary">
                  PNG or JPG, up to 5 MB
                </Typography>
              </Box>
            )}
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ p: { xs: 2, sm: 2.5 }, gap: 1, '& .MuiButton-root': { minHeight: 44 } }}>
        <Button variant="outlined" disabled={isSubmitting} onClick={handleDialogClose}>Cancel</Button>
        <Button
          variant="contained"
          disabled={!pendingPhoto || isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : <SaveRoundedIcon />}
          onClick={handleUseThisPhoto}
        >
          {isSubmitting ? 'Saving…' : 'Use this photo'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
