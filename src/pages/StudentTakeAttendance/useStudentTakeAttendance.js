import { useEffect, useState } from 'react';
import { getFaceEnrollment, submitScan, verifyFace } from '@/api/faceAttendance.service';
import { GEOLOCATION_OPTIONS } from '@/constants/attendance';

export const TAKE_ATTENDANCE_STEP = Object.freeze({
  LOADING: 'loading',
  NOT_ENROLLED: 'not-enrolled',
  FACE_VERIFY: 'face-verify',
  SCANNING: 'scanning',
  RESULT: 'result',
});

function resolveRequestUrl(config) {
  if (!config) {
    return undefined;
  }

  const base = (config.baseURL ?? '').replace(/\/+$/, '');
  const path = (config.url ?? '').replace(/^\/+/, '');
  return [base, path].filter(Boolean).join('/');
}

function logRequestError(context, requestError) {
  const { response, config, code, message } = requestError;

  console.error(`[take-attendance] ${context} failed`, {
    requestMethod: config?.method?.toUpperCase(),
    requestUrl: resolveRequestUrl(config),
    errorCode: code,
    errorMessage: message,
    httpStatus: response?.status,
    responseBody: response?.data,
  });
}

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  const serverMessage = requestError.response?.data?.detail
    ?? requestError.response?.data?.message
    ?? requestError.response?.data?.title;
  if (serverMessage) {
    return serverMessage;
  }

  if (requestError.code === 'ECONNABORTED' || /timeout/i.test(requestError.message ?? '')) {
    return 'The request timed out before the server responded. The first face check is slow while the model loads — wait a moment and try again.';
  }

  if (!requestError.response) {
    const cause = requestError.code ?? requestError.message ?? 'network error';
    return `Could not reach the server (${cause}). Confirm the backend is running at ${import.meta.env.VITE_API_BASE_URL}.`;
  }

  return `${fallbackMessage} (HTTP ${requestError.response.status})`;
}

export function useStudentTakeAttendance() {
  const [step, setStep] = useState(TAKE_ATTENDANCE_STEP.LOADING);
  const [checkErrorMessage, setCheckErrorMessage] = useState('');
  const [faceErrorMessage, setFaceErrorMessage] = useState('');
  const [isVerifyingFace, setIsVerifyingFace] = useState(false);
  const [facePassToken, setFacePassToken] = useState('');
  const [scanErrorMessage, setScanErrorMessage] = useState('');
  const [isSubmittingScan, setIsSubmittingScan] = useState(false);
  const [scanAttempt, setScanAttempt] = useState(0);
  const [scanResult, setScanResult] = useState(null);
  const [location, setLocation] = useState(null);
  const [reloadRequest, setReloadRequest] = useState(0);

  useEffect(function checkEnrollmentStatus() {
    const abortController = new AbortController();

    async function requestEnrollmentStatus() {
      setStep(TAKE_ATTENDANCE_STEP.LOADING);
      setCheckErrorMessage('');

      try {
        const enrollmentStatus = await getFaceEnrollment({ signal: abortController.signal });
        if (abortController.signal.aborted) {
          return;
        }

        setStep(enrollmentStatus.isEnrolled
          ? TAKE_ATTENDANCE_STEP.FACE_VERIFY
          : TAKE_ATTENDANCE_STEP.NOT_ENROLLED);
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          logRequestError('enrollment status check', requestError);
          setCheckErrorMessage(getErrorMessage(
            requestError,
            'Your enrollment status could not be checked.',
          ));
        }
      }
    }

    requestEnrollmentStatus();

    return function cancelEnrollmentCheck() {
      abortController.abort();
    };
  }, [reloadRequest]);

  useEffect(function watchLocationWhileScanning() {
    if (step !== TAKE_ATTENDANCE_STEP.SCANNING || !navigator.geolocation) {
      return undefined;
    }

    let isCancelled = false;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isCancelled) {
          setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        }
      },
      () => {},
      GEOLOCATION_OPTIONS,
    );

    return function cancelLocationWatch() {
      isCancelled = true;
    };
  }, [step]);

  async function verifyFaceCapture(probeImageBase64) {
    setIsVerifyingFace(true);
    setFaceErrorMessage('');

    console.info('[take-attendance] step 1: captured probe photo, POST api/attendance/face/verify', {
      probeBytesApprox: probeImageBase64.length,
    });

    try {
      const verifyResponse = await verifyFace({ probeImageBase64 });
      console.info('[take-attendance] step 1: backend responded 200', verifyResponse);

      if (!verifyResponse.matched) {
        console.info('[take-attendance] step 1: backend says matched=false, staying on face-verify');
        setFaceErrorMessage(
          "We couldn't verify your identity. Face the camera directly with even lighting, then try again.",
        );
        return;
      }

      console.info('[take-attendance] step 1: matched, moving to QR scan');
      setFacePassToken(verifyResponse.facePassToken);
      setStep(TAKE_ATTENDANCE_STEP.SCANNING);
    } catch (requestError) {
      if (requestError.response?.status === 409) {
        console.info('[take-attendance] step 1: backend 409 not-enrolled, routing to profile prompt');
        setStep(TAKE_ATTENDANCE_STEP.NOT_ENROLLED);
        return;
      }

      logRequestError('face verification', requestError);
      setFaceErrorMessage(getErrorMessage(requestError, 'Face verification failed. Please try again.'));
    } finally {
      setIsVerifyingFace(false);
    }
  }

  async function submitDecodedScan(sessionPayload) {
    setIsSubmittingScan(true);
    setScanErrorMessage('');

    try {
      const scanResponse = await submitScan({
        sessionPayload,
        facePassToken,
        latitude: location?.latitude,
        longitude: location?.longitude,
      });
      setScanResult(scanResponse);
      setStep(TAKE_ATTENDANCE_STEP.RESULT);
    } catch (requestError) {
      if (requestError.response?.data?.title === 'Face verification expired') {
        setFacePassToken('');
        setFaceErrorMessage('Your face verification expired. Verify your identity again, then scan.');
        setStep(TAKE_ATTENDANCE_STEP.FACE_VERIFY);
      } else {
        logRequestError('attendance scan', requestError);
        setScanErrorMessage(getErrorMessage(
          requestError,
          'That QR code could not be processed. Try scanning again.',
        ));
        setScanAttempt((count) => count + 1);
      }
    } finally {
      setIsSubmittingScan(false);
    }
  }

  function retryScanning() {
    setScanErrorMessage('');
    setScanAttempt((count) => count + 1);
  }

  function startOver() {
    setScanResult(null);
    setScanErrorMessage('');
    setFaceErrorMessage('');
    setFacePassToken('');
    setLocation(null);
    setScanAttempt((count) => count + 1);
    setReloadRequest((count) => count + 1);
  }

  return {
    step,
    checkErrorMessage,
    faceErrorMessage,
    isVerifyingFace,
    scanErrorMessage,
    isSubmittingScan,
    scanAttempt,
    scanResult,
    verifyFaceCapture,
    submitDecodedScan,
    retryScanning,
    startOver,
    retryEnrollmentCheck: () => setReloadRequest((count) => count + 1),
  };
}
