import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { QR_SCAN_INTERVAL_MS, QR_SCAN_MAX_DIMENSION_PX } from '@/constants/attendance';

function getCameraErrorMessage(cameraError) {
  if (cameraError.name === 'NotAllowedError' || cameraError.name === 'PermissionDeniedError') {
    return 'Camera access was denied. Allow camera access in your browser settings, then try again.';
  }

  if (cameraError.name === 'NotFoundError' || cameraError.name === 'DevicesNotFoundError') {
    return 'No camera was found on this device.';
  }

  return 'The camera could not be started. Please try again.';
}

export function QrScanner({ onDetect }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const hasDetectedRef = useRef(false);
  const [canvas] = useState(() => document.createElement('canvas'));
  const [isStarting, setIsStarting] = useState(true);
  const [cameraErrorMessage, setCameraErrorMessage] = useState('');
  const [startRequest, setStartRequest] = useState(0);

  useEffect(function startCamera() {
    let isCancelled = false;
    hasDetectedRef.current = false;

    async function requestCameraStream() {
      setIsStarting(true);
      setCameraErrorMessage('');

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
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
  }, [startRequest]);

  useEffect(function scanForQrCode() {
    if (isStarting || cameraErrorMessage) {
      return undefined;
    }

    const scanIntervalId = setInterval(() => {
      const videoElement = videoRef.current;
      if (!videoElement || hasDetectedRef.current || videoElement.readyState !== videoElement.HAVE_ENOUGH_DATA) {
        return;
      }

      const scale = Math.min(
        1,
        QR_SCAN_MAX_DIMENSION_PX / Math.max(videoElement.videoWidth, videoElement.videoHeight),
      );
      canvas.width = Math.round(videoElement.videoWidth * scale);
      canvas.height = Math.round(videoElement.videoHeight * scale);

      const canvasContext = canvas.getContext('2d');
      canvasContext.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
      const frameImageData = canvasContext.getImageData(0, 0, canvas.width, canvas.height);
      const decodedQrCode = jsQR(frameImageData.data, frameImageData.width, frameImageData.height);

      if (decodedQrCode?.data) {
        hasDetectedRef.current = true;
        onDetect(decodedQrCode.data);
      }
    }, QR_SCAN_INTERVAL_MS);

    return () => clearInterval(scanIntervalId);
  }, [isStarting, cameraErrorMessage, onDetect, canvas]);

  if (cameraErrorMessage) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center', py: 3 }}>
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
          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
        Point your camera at the QR code your instructor is displaying.
      </Typography>
    </Box>
  );
}
