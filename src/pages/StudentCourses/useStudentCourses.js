import { useEffect, useState } from 'react';
import {
  getStudentCourseAttendance,
  getStudentCourseDetails,
  getStudentCourses,
} from '@/api/studentCourses.service';

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (requestError.response?.status === 403) {
    return requestError.response.data?.detail
      ?? requestError.response.data?.title
      ?? 'Your account does not have permission to view student courses.';
  }

  if (requestError.response?.status === 404) {
    return 'This course is no longer available in your enrollment.';
  }

  return requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

export function useStudentCourses() {
  const [coursesState, setCoursesState] = useState({
    courses: [],
    isLoading: true,
    errorMessage: '',
  });
  const [coursesReloadRequest, setCoursesReloadRequest] = useState(0);
  const [activeDialog, setActiveDialog] = useState(null);

  useEffect(function loadStudentCourses() {
    const abortController = new AbortController();

    async function requestStudentCourses() {
      try {
        const courses = await getStudentCourses({ signal: abortController.signal });
        setCoursesState({ courses, isLoading: false, errorMessage: '' });
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setCoursesState((currentState) => ({
            ...currentState,
            isLoading: false,
            errorMessage: getErrorMessage(
              requestError,
              'Your courses could not be loaded. Please try again.',
            ),
          }));
        }
      }
    }

    requestStudentCourses();

    return function cancelStudentCoursesRequest() {
      abortController.abort();
    };
  }, [coursesReloadRequest]);

  const dialogType = activeDialog?.type;
  const dialogCourseId = activeDialog?.course.id;
  const dialogReloadRequest = activeDialog?.reloadRequest;

  useEffect(function loadCourseDialogData() {
    if (!dialogType || !dialogCourseId) return undefined;

    const abortController = new AbortController();

    async function requestCourseDialogData() {
      try {
        const dialogData = dialogType === 'details'
          ? await getStudentCourseDetails({
            courseId: dialogCourseId,
            signal: abortController.signal,
          })
          : await getStudentCourseAttendance({
            courseId: dialogCourseId,
            signal: abortController.signal,
          });

        setActiveDialog((currentDialog) => {
          if (currentDialog?.type !== dialogType || currentDialog.course.id !== dialogCourseId) {
            return currentDialog;
          }

          return {
            ...currentDialog,
            data: dialogData,
            isLoading: false,
            errorMessage: '',
          };
        });
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setActiveDialog((currentDialog) => {
            if (currentDialog?.type !== dialogType || currentDialog.course.id !== dialogCourseId) {
              return currentDialog;
            }

            return {
              ...currentDialog,
              isLoading: false,
              errorMessage: getErrorMessage(
                requestError,
                dialogType === 'details'
                  ? 'The course details could not be loaded. Please try again.'
                  : 'The course attendance could not be loaded. Please try again.',
              ),
            };
          });
        }
      }
    }

    requestCourseDialogData();

    return function cancelCourseDialogRequest() {
      abortController.abort();
    };
  }, [dialogCourseId, dialogReloadRequest, dialogType]);

  function retryCourses() {
    setCoursesState((currentState) => ({
      ...currentState,
      isLoading: true,
      errorMessage: '',
    }));
    setCoursesReloadRequest((requestNumber) => requestNumber + 1);
  }

  function openCourseDetails(course) {
    setActiveDialog({
      type: 'details',
      course,
      data: null,
      isLoading: true,
      errorMessage: '',
      reloadRequest: 0,
    });
  }

  function openCourseAttendance(course) {
    setActiveDialog({
      type: 'attendance',
      course,
      data: null,
      isLoading: true,
      errorMessage: '',
      reloadRequest: 0,
    });
  }

  function retryDialog() {
    setActiveDialog((currentDialog) => currentDialog
      ? {
        ...currentDialog,
        isLoading: true,
        errorMessage: '',
        reloadRequest: currentDialog.reloadRequest + 1,
      }
      : null);
  }

  function closeDialog() {
    setActiveDialog(null);
  }

  return {
    ...coursesState,
    activeDialog,
    retryCourses,
    openCourseDetails,
    openCourseAttendance,
    retryDialog,
    closeDialog,
  };
}
