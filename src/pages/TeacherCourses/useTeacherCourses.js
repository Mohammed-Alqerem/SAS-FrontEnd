import { useEffect, useState } from 'react';
import { getTeacherCourseDetails, getTeacherCourses } from '@/api/teacherCourses.service';

const COURSE_PAGE_SIZE = 100;
const SEARCH_DEBOUNCE_MILLISECONDS = 300;

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (requestError.response?.status === 403) {
    return 'Your account does not have permission to view teacher courses.';
  }

  if (requestError.response?.status === 404) {
    return 'This course is no longer available.';
  }

  return requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

export function useTeacherCourses() {
  const [coursesResponse, setCoursesResponse] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadRequest, setReloadRequest] = useState(0);

  useEffect(function loadTeacherCourses() {
    const abortController = new AbortController();

    const searchDelay = window.setTimeout(async function requestTeacherCourses() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const teacherCoursesResponse = await getTeacherCourses({
          search: searchTerm,
          page: 1,
          pageSize: COURSE_PAGE_SIZE,
          signal: abortController.signal,
        });

        setCoursesResponse(teacherCoursesResponse);
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setErrorMessage(getErrorMessage(
            requestError,
            'Your courses could not be loaded. Please try again.',
          ));
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, SEARCH_DEBOUNCE_MILLISECONDS);

    return function cancelCoursesRequest() {
      window.clearTimeout(searchDelay);
      abortController.abort();
    };
  }, [reloadRequest, searchTerm]);

  const [detailsDialog, setDetailsDialog] = useState(null);
  const detailsCourseId = detailsDialog?.course.id;
  const detailsReloadRequest = detailsDialog?.reloadRequest;

  useEffect(function loadCourseDetails() {
    if (!detailsCourseId) return undefined;

    const abortController = new AbortController();

    async function requestCourseDetails() {
      try {
        const courseDetails = await getTeacherCourseDetails({
          courseId: detailsCourseId,
          signal: abortController.signal,
        });

        setDetailsDialog((currentDialog) => (currentDialog?.course.id === detailsCourseId
          ? { ...currentDialog, data: courseDetails, isLoading: false, errorMessage: '' }
          : currentDialog));
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setDetailsDialog((currentDialog) => (currentDialog?.course.id === detailsCourseId
            ? {
              ...currentDialog,
              isLoading: false,
              errorMessage: getErrorMessage(
                requestError,
                'The course details could not be loaded. Please try again.',
              ),
            }
            : currentDialog));
        }
      }
    }

    requestCourseDetails();

    return function cancelCourseDetailsRequest() {
      abortController.abort();
    };
  }, [detailsCourseId, detailsReloadRequest]);

  function retryLoading() {
    setReloadRequest((requestNumber) => requestNumber + 1);
  }

  function openCourseDetails(course) {
    setDetailsDialog({
      course,
      data: null,
      isLoading: true,
      errorMessage: '',
      reloadRequest: 0,
    });
  }

  function retryCourseDetails() {
    setDetailsDialog((currentDialog) => (currentDialog
      ? {
        ...currentDialog,
        isLoading: true,
        errorMessage: '',
        reloadRequest: currentDialog.reloadRequest + 1,
      }
      : null));
  }

  function closeCourseDetails() {
    setDetailsDialog(null);
  }

  return {
    courses: coursesResponse?.items ?? [],
    totalCourseCount: coursesResponse?.totalCount ?? 0,
    searchTerm,
    isLoading,
    errorMessage,
    updateSearchTerm: setSearchTerm,
    retryLoading,
    detailsDialog,
    openCourseDetails,
    retryCourseDetails,
    closeCourseDetails,
  };
}
