import { useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import CameraAltRoundedIcon from '@mui/icons-material/CameraAltRounded';
import VideocamOffRoundedIcon from '@mui/icons-material/VideocamOffRounded';
import {
  FACE_CAPTURE_JPEG_QUALITY,
  FACE_CAPTURE_MAX_DIMENSION_PX,
} from '@/constants/attendance';

function getCameraErrorMessage(cameraError) {
  if (cameraError.name === 'NotAllowedError' || cameraError.name === 'PermissionDeniedError') {
    return 'Camera access was denied. Allow camera access in your browser settings, then try again.';
  }

  if (cameraError.name === 'NotFoundError' || cameraError.name === 'DevicesNotFoundError') {
    return 'No camera was found on this device.';
  }

  return 'The camera could not be started. Please try again.';
}

function captureFrameAsJpegDataUri(videoElement) {
  const sourceWidth = videoElement.videoWidth;
  const sourceHeight = videoElement.videoHeight;
  const scale = Math.min(1, FACE_CAPTURE_MAX_DIMENSION_PX / Math.max(sourceWidth, sourceHeight));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sourceWidth * scale);
  canvas.height = Math.round(sourceHeight * scale);

  const canvasContext = canvas.getContext('2d');
  canvasContext.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', FACE_CAPTURE_JPEG_QUALITY);
}

export function CameraCapture({ onCapture, facingMode = 'user', disabled = false }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [isStarting, setIsStarting] = useState(true);
  const [cameraErrorMessage, setCameraErrorMessage] = useState('');
  const [startRequest, setStartRequest] = useState(0);

  useEffect(function startCamera() {
    let isCancelled = false;

    async function requestCameraStream() {
      setIsStarting(true);
      setCameraErrorMessage('');

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });

        if (isCancelled) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (cameraError) {
        if (!isCancelled) {
          setCameraErrorMessage(getCameraErrorMessage(cameraError));
        }
      } finally {
        if (!isCancelled) {
          setIsStarting(false);
        }
      }
    }

    requestCameraStream();

    return function stopCamera() {
      isCancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [facingMode, startRequest]);

  function handleCapture() {
    if (!videoRef.current) {
      return;
    }

    onCapture(captureFrameAsJpegDataUri(videoRef.current));
  }

  if (cameraErrorMessage) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center', py: 3 }}>
        <VideocamOffRoundedIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
        <Alert severity="warning" sx={{ width: '100%' }}>{cameraErrorMessage}</Alert>
        <Button variant="outlined" onClick={() => setStartRequest((count) => count + 1)}>
          Try again
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center' }}>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 360,
          aspectRatio: '1 / 1',
          borderRadius: 3,
          overflow: 'hidden',
          backgroundColor: 'grey.900',
        }}
      >
        {isStarting ? (
          <Box sx={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          >
            <CircularProgress size={28} sx={{ color: 'common.white' }} />
          </Box>
        ) : null}
        <Box
          component="video"
          ref={videoRef}
          autoPlay
          playsInline
          muted
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: facingMode === 'user' ? 'scaleX(-1)' : 'none',
          }}
        />
      </Box>

      <Button
        variant="contained"
        size="large"
        startIcon={<CameraAltRoundedIcon />}
        disabled={isStarting || disabled}
        onClick={handleCapture}
        sx={{ minHeight: 44, minWidth: 200 }}
      >
        Capture photo
      </Button>
      <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
        Center your face in the frame with good lighting.
      </Typography>
    </Box>
  );
}
