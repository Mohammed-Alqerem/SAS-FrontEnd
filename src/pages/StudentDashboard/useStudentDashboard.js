import { useCallback, useEffect, useState } from 'react';
import {
  getStudentAttendanceRate,
  getStudentAttendanceSummary,
  getStudentTodaySessions,
} from '@/api/studentDashboard.service';
import { getStudentCourses } from '@/api/studentCourses.service';

const EMPTY_ATTENDANCE_SUMMARY = {
  totalSessions: 0,
  presentCount: 0,
  absentCount: 0,
};

const EMPTY_ATTENDANCE_RATE = {
  attendancePercentage: 0,
  presentCount: 0,
  absentCount: 0,
};

function getLocalDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (requestError.response?.status === 403) {
    return 'Your account does not have permission to view student attendance.';
  }

  return requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

function useDashboardResource(requestResource, initialData, fallbackErrorMessage) {
  const [resourceState, setResourceState] = useState({
    data: initialData,
    isLoading: true,
    errorMessage: '',
  });
  const [reloadRequest, setReloadRequest] = useState(0);

  useEffect(function loadDashboardResource() {
    const abortController = new AbortController();

    async function requestDashboardResource() {
      setResourceState((currentState) => ({
        ...currentState,
        isLoading: true,
        errorMessage: '',
      }));

      try {
        const resourceData = await requestResource(abortController.signal);
        setResourceState({
          data: resourceData,
          isLoading: false,
          errorMessage: '',
        });
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setResourceState((currentState) => ({
            ...currentState,
            isLoading: false,
            errorMessage: getErrorMessage(requestError, fallbackErrorMessage),
          }));
        }
      }
    }

    requestDashboardResource();

    return function cancelDashboardResourceRequest() {
      abortController.abort();
    };
  }, [fallbackErrorMessage, reloadRequest, requestResource]);

  const retry = useCallback(function retryDashboardResource() {
    setReloadRequest((requestNumber) => requestNumber + 1);
  }, []);

  return { ...resourceState, retry };
}

export function useStudentDashboard() {
  const requestAttendanceSummary = useCallback(
    (signal) => getStudentAttendanceSummary({ signal }),
    [],
  );
  const requestAttendanceRate = useCallback(
    (signal) => getStudentAttendanceRate({ signal }),
    [],
  );
  const requestTodaySessions = useCallback(
    (signal) => getStudentTodaySessions({ date: getLocalDateValue(new Date()), signal }),
    [],
  );
  const requestEnrolledCourses = useCallback(
    (signal) => getStudentCourses({ signal }),
    [],
  );

  const attendanceSummary = useDashboardResource(
    requestAttendanceSummary,
    EMPTY_ATTENDANCE_SUMMARY,
    'Your attendance summary could not be loaded. Please try again.',
  );
  const attendanceRate = useDashboardResource(
    requestAttendanceRate,
    EMPTY_ATTENDANCE_RATE,
    'Your attendance rate could not be loaded. Please try again.',
  );
  const todaySessions = useDashboardResource(
    requestTodaySessions,
    [],
    "Today's sessions could not be loaded. Please try again.",
  );
  const enrolledCourses = useDashboardResource(
    requestEnrolledCourses,
    [],
    'Your courses could not be loaded. Please try again.',
  );

  return { attendanceSummary, attendanceRate, todaySessions, enrolledCourses };
}
