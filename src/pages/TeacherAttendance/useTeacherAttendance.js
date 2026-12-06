import { useEffect, useState } from 'react';
import {
  deleteAttendance,
  getCourseAttendanceForDate,
  recordAttendance,
  updateAttendance,
} from '@/api/teacherAttendance.service';

function todayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  return requestError.response?.data?.detail
    ?? requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

function describeStatusTransition(studentName, previousStatus, nextStatus) {
  if (previousStatus === nextStatus) {
    return '';
  }

  if (nextStatus === 'Withdrawn') {
    return `${studentName} reached the absence threshold and was withdrawn from this course.`;
  }

  return `${studentName} is back below the absence threshold and was reinstated as Active.`;
}

export function useTeacherAttendance(initialCourseId) {
  const [selectedCourseId, setSelectedCourseId] = useState(() => initialCourseId ?? '');
  const [selectedDate, setSelectedDate] = useState(todayIsoDate);
  const [reloadRequest, setReloadRequest] = useState(0);

  const [roster, setRoster] = useState(null);
  const [isRosterLoading, setIsRosterLoading] = useState(false);
  const [rosterErrorMessage, setRosterErrorMessage] = useState('');

  const [savingStudentId, setSavingStudentId] = useState('');
  const [deletingStudentId, setDeletingStudentId] = useState('');
  const [rowErrorByStudentId, setRowErrorByStudentId] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(function loadRoster() {
    if (!selectedCourseId || !selectedDate) {
      return undefined;
    }

    const abortController = new AbortController();

    async function requestRoster() {
      setIsRosterLoading(true);
      setRosterErrorMessage('');
      setRowErrorByStudentId({});
      setRoster(null);

      try {
        const rosterResponse = await getCourseAttendanceForDate({
          courseId: selectedCourseId,
          date: selectedDate,
          signal: abortController.signal,
        });
        setRoster(rosterResponse);
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setRoster(null);
          setRosterErrorMessage(getErrorMessage(
            requestError,
            'The roster could not be loaded. Please try again.',
          ));
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsRosterLoading(false);
        }
      }
    }

    requestRoster();

    return function cancelRosterRequest() {
      abortController.abort();
    };
  }, [selectedCourseId, selectedDate, reloadRequest]);

  function replaceEntry(studentId, updatedEntry) {
    setRoster((currentRoster) => (currentRoster
      ? {
        ...currentRoster,
        entries: currentRoster.entries.map((entry) => (entry.studentId === studentId
          ? updatedEntry
          : entry)),
      }
      : currentRoster));
  }

  function setRowError(studentId, message) {
    setRowErrorByStudentId((currentErrors) => ({ ...currentErrors, [studentId]: message }));
  }

  function clearRowError(studentId) {
    setRowErrorByStudentId((currentErrors) => {
      if (!currentErrors[studentId]) {
        return currentErrors;
      }

      const nextErrors = { ...currentErrors };
      delete nextErrors[studentId];
      return nextErrors;
    });
  }

  async function saveRow(studentId, { mark, notes }) {
    const targetEntry = roster?.entries.find((entry) => entry.studentId === studentId);
    if (!targetEntry || !mark) {
      return;
    }

    setSavingStudentId(studentId);
    clearRowError(studentId);
    setStatusMessage('');

    const requestPayload = {
      courseId: roster.courseId,
      isAbsent: mark === 'absent',
      notes: notes.trim() || null,
    };

    try {
      const savedRecord = targetEntry.attendanceId
        ? await updateAttendance({ ...requestPayload, attendanceId: targetEntry.attendanceId })
        : await recordAttendance({ ...requestPayload, studentId, date: selectedDate });

      replaceEntry(studentId, {
        ...targetEntry,
        attendanceId: savedRecord.id,
        isAbsent: savedRecord.isAbsent,
        isExcused: savedRecord.isExcused,
        notes: savedRecord.notes ?? '',
        enrollmentStatus: savedRecord.enrollmentStatus,
      });

      const transitionMessage = describeStatusTransition(
        targetEntry.studentName,
        targetEntry.enrollmentStatus,
        savedRecord.enrollmentStatus,
      );
      if (transitionMessage) {
        setStatusMessage(transitionMessage);
      }
    } catch (requestError) {
      setRowError(studentId, getErrorMessage(
        requestError,
        'That attendance mark could not be saved.',
      ));
    } finally {
      setSavingStudentId('');
    }
  }

  async function deleteRow(studentId, attendanceId) {
    if (!attendanceId || !roster) {
      return;
    }

    setDeletingStudentId(studentId);
    clearRowError(studentId);
    setStatusMessage('');

    try {
      await deleteAttendance({ courseId: roster.courseId, attendanceId });
      setStatusMessage('Attendance mark removed.');
      setReloadRequest((requestNumber) => requestNumber + 1);
    } catch (requestError) {
      setRowError(studentId, getErrorMessage(
        requestError,
        'That attendance mark could not be removed.',
      ));
    } finally {
      setDeletingStudentId('');
    }
  }

  return {
    selectedCourseId,
    selectedDate,
    roster,
    isRosterLoading,
    rosterErrorMessage,
    savingStudentId,
    deletingStudentId,
    rowErrorByStudentId,
    statusMessage,
    selectCourse: setSelectedCourseId,
    selectDate: setSelectedDate,
    retryLoading: () => setReloadRequest((requestNumber) => requestNumber + 1),
    saveRow,
    deleteRow,
    clearStatusMessage: () => setStatusMessage(''),
  };
}
