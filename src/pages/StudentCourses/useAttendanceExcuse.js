import { useEffect, useMemo, useState } from 'react';
import {
  getStudentCourseExcuses,
  submitStudentExcuse,
} from '@/api/studentWithdrawal.service';

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  const responseData = requestError.response?.data;
  if (responseData?.errors && typeof responseData.errors === 'object') {
    const firstFieldErrors = Object.values(responseData.errors)[0];
    if (Array.isArray(firstFieldErrors) && firstFieldErrors.length > 0) {
      return firstFieldErrors[0];
    }
  }

  return responseData?.detail
    ?? responseData?.message
    ?? responseData?.title
    ?? fallbackMessage;
}

export function useAttendanceExcuse(courseId) {
  const [excuseView, setExcuseView] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadErrorMessage, setLoadErrorMessage] = useState('');
  const [reloadRequest, setReloadRequest] = useState(0);

  const [activeAbsence, setActiveAbsence] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorMessage, setSubmitErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(function loadCourseExcuses() {
    if (!courseId) {
      return undefined;
    }

    const abortController = new AbortController();

    async function requestCourseExcuses() {
      setIsLoading(true);
      setLoadErrorMessage('');
      setExcuseView(null);

      try {
        const courseExcuses = await getStudentCourseExcuses({
          courseId,
          signal: abortController.signal,
        });
        setExcuseView(courseExcuses);
      } catch (requestError) {
        if (abortController.signal.aborted) {
          return;
        }

        if (requestError.response?.status !== 404) {
          setLoadErrorMessage(getErrorMessage(
            requestError,
            'Excuse options for this course could not be loaded.',
          ));
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    requestCourseExcuses();

    return function cancelCourseExcusesRequest() {
      abortController.abort();
    };
  }, [courseId, reloadRequest]);

  const excuseByAttendanceId = useMemo(() => {
    const lookup = new Map();
    (excuseView?.excuses ?? []).forEach((excuse) => lookup.set(excuse.attendanceId, excuse));
    return lookup;
  }, [excuseView]);

  const excusableAttendanceIds = useMemo(
    () => new Set((excuseView?.excusableAbsences ?? []).map((absence) => absence.attendanceId)),
    [excuseView],
  );

  function openExcuseDialog(attendanceRecord) {
    setActiveAbsence(attendanceRecord);
    setSubmitErrorMessage('');
  }

  function closeExcuseDialog() {
    if (isSubmitting) {
      return;
    }

    setActiveAbsence(null);
    setSubmitErrorMessage('');
  }

  async function submitExcuse({ justification, files }) {
    if (!activeAbsence || !courseId) {
      return;
    }

    setIsSubmitting(true);
    setSubmitErrorMessage('');

    try {
      await submitStudentExcuse({
        courseId,
        attendanceId: activeAbsence.id,
        justification,
        files,
      });
      setActiveAbsence(null);
      setSuccessMessage('Your excuse was submitted and is now pending review.');
      setReloadRequest((requestNumber) => requestNumber + 1);
    } catch (requestError) {
      setSubmitErrorMessage(getErrorMessage(
        requestError,
        'Your excuse could not be submitted. Please try again.',
      ));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    isExcuseInfoLoading: isLoading,
    excuseLoadErrorMessage: loadErrorMessage,
    canSubmitExcuse: excuseView?.canSubmitExcuse ?? false,
    excuseByAttendanceId,
    excusableAttendanceIds,
    activeAbsence,
    isSubmittingExcuse: isSubmitting,
    submitExcuseErrorMessage: submitErrorMessage,
    excuseSuccessMessage: successMessage,
    openExcuseDialog,
    closeExcuseDialog,
    submitExcuse,
    clearExcuseSuccessMessage: () => setSuccessMessage(''),
  };
}
