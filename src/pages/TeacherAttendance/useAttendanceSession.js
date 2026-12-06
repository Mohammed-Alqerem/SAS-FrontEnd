import { useEffect, useRef, useState } from 'react';
import {
  endAttendanceSession,
  getAttendanceSessionQr,
  listAttendanceSessions,
  startAttendanceSession,
} from '@/api/attendanceSession.service';
import { DEFAULT_GEOFENCE_RADIUS_METERS, GEOLOCATION_OPTIONS } from '@/constants/attendance';

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  return requestError.response?.data?.detail
    ?? requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

function requestCurrentPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, GEOLOCATION_OPTIONS);
  });
}

function getGeolocationErrorMessage(geolocationError) {
  const permissionDenied = 1;
  const positionUnavailable = 2;
  const timeout = 3;

  switch (geolocationError?.code) {
    case permissionDenied:
      return "Location permission is blocked for this site. Allow location in your browser's site settings, then start the session again.";
    case positionUnavailable:
      return "Your device couldn't determine a location. Turn on your operating system's location services (or use a device with GPS), then try again.";
    case timeout:
      return 'Getting your location took too long. Check your connection and location settings, then try again.';
    default:
      return "Couldn't read your location. Allow location access and try again, or turn off the location check to start without it.";
  }
}

export function useAttendanceSession(courseId, sessionDate) {
  const [activeSession, setActiveSession] = useState(null);
  const [qr, setQr] = useState(null);
  const [isLookingUpSession, setIsLookingUpSession] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [sessionErrorMessage, setSessionErrorMessage] = useState('');
  const [geofenceRequired, setGeofenceRequired] = useState(false);
  const qrTimerRef = useRef(null);

  useEffect(function lookUpOpenSession() {
    const abortController = new AbortController();

    async function requestOpenSession() {
      if (!courseId || !sessionDate) {
        setActiveSession(null);
        setIsLookingUpSession(false);
        return;
      }

      setIsLookingUpSession(true);

      try {
        const openSessions = await listAttendanceSessions({
          courseId,
          status: 'Open',
          signal: abortController.signal,
        });
        if (!abortController.signal.aborted) {
          setActiveSession(openSessions.find((session) => session.sessionDate === sessionDate) ?? null);
        }
      } catch {
        if (!abortController.signal.aborted) {
          setActiveSession(null);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLookingUpSession(false);
        }
      }
    }

    requestOpenSession();

    return function cancelOpenSessionLookup() {
      abortController.abort();
    };
  }, [courseId, sessionDate]);

  useEffect(function refreshQrOnRotation() {
    let isCancelled = false;

    async function refreshQr() {
      if (!activeSession || !courseId) {
        setQr(null);
        return;
      }

      try {
        const qrResponse = await getAttendanceSessionQr({ courseId, sessionId: activeSession.id });
        if (isCancelled) {
          return;
        }

        setQr(qrResponse);
        qrTimerRef.current = setTimeout(refreshQr, qrResponse.expiresInSeconds * 1000);
      } catch (requestError) {
        if (!isCancelled) {
          setSessionErrorMessage(getErrorMessage(requestError, 'The QR code could not be refreshed.'));
        }
      }
    }

    refreshQr();

    return function stopQrRefresh() {
      isCancelled = true;
      clearTimeout(qrTimerRef.current);
    };
  }, [activeSession, courseId]);

  async function startSession() {
    setSessionErrorMessage('');

    let teacherLatitude;
    let teacherLongitude;

    if (geofenceRequired) {
      if (!navigator.geolocation) {
        setSessionErrorMessage(
          "This browser doesn't support location access. Turn off the location check to start the session.",
        );
        return;
      }

      setIsLocating(true);
      try {
        const position = await requestCurrentPosition();
        teacherLatitude = position.coords.latitude;
        teacherLongitude = position.coords.longitude;
      } catch (geolocationError) {
        setSessionErrorMessage(getGeolocationErrorMessage(geolocationError));
        setIsLocating(false);
        return;
      }
      setIsLocating(false);
    }

    setIsStarting(true);
    try {
      const startedSession = await startAttendanceSession({
        courseId,
        sessionDate,
        geofenceRequired,
        teacherLatitude,
        teacherLongitude,
        geofenceRadiusMeters: geofenceRequired ? DEFAULT_GEOFENCE_RADIUS_METERS : undefined,
      });
      setActiveSession(startedSession);
    } catch (requestError) {
      setSessionErrorMessage(getErrorMessage(requestError, 'The session could not be started.'));
    } finally {
      setIsStarting(false);
    }
  }

  async function endSession(onEnded) {
    if (!activeSession) {
      return;
    }

    setIsEnding(true);
    setSessionErrorMessage('');

    try {
      await endAttendanceSession({ courseId, sessionId: activeSession.id });
      setActiveSession(null);
      setQr(null);
      onEnded?.();
    } catch (requestError) {
      setSessionErrorMessage(getErrorMessage(requestError, 'The session could not be ended.'));
    } finally {
      setIsEnding(false);
    }
  }

  return {
    activeSession,
    qr,
    isLookingUpSession,
    isStarting,
    isEnding,
    isLocating,
    sessionErrorMessage,
    geofenceRequired,
    setGeofenceRequired,
    startSession,
    endSession,
  };
}
