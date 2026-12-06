import { useEffect, useState } from 'react';
import { getTeacherStudents } from '@/api/teacherStudents.service';

const STUDENTS_PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MILLISECONDS = 300;

function getErrorMessage(requestError) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (requestError.response?.status === 403) {
    return 'Your account does not have permission to view teacher students.';
  }

  return requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? 'Your students could not be loaded. Please try again.';
}

export function useTeacherStudents() {
  const [studentsResponse, setStudentsResponse] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadRequest, setReloadRequest] = useState(0);

  useEffect(function loadTeacherStudents() {
    const abortController = new AbortController();

    const searchDelay = window.setTimeout(async function requestTeacherStudents() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const teacherStudentsResponse = await getTeacherStudents({
          search: searchTerm,
          courseId: selectedCourseId,
          page: currentPage,
          pageSize: STUDENTS_PAGE_SIZE,
          signal: abortController.signal,
        });

        setStudentsResponse(teacherStudentsResponse);
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setErrorMessage(getErrorMessage(requestError));
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, SEARCH_DEBOUNCE_MILLISECONDS);

    return function cancelStudentsRequest() {
      window.clearTimeout(searchDelay);
      abortController.abort();
    };
  }, [currentPage, reloadRequest, searchTerm, selectedCourseId]);

  function updateSearchTerm(nextSearchTerm) {
    setSearchTerm(nextSearchTerm);
    setCurrentPage(1);
  }

  function updateSelectedCourseId(nextCourseId) {
    setSelectedCourseId(nextCourseId);
    setCurrentPage(1);
  }

  function retryLoading() {
    setReloadRequest((requestNumber) => requestNumber + 1);
  }

  return {
    students: studentsResponse?.items ?? [],
    courses: studentsResponse?.courses ?? [],
    totalStudentCount: studentsResponse?.totalCount ?? 0,
    totalTeacherStudentCount: studentsResponse?.totalTeacherStudentCount ?? 0,
    totalPages: studentsResponse?.totalPages ?? 0,
    selectedCourseId,
    searchTerm,
    currentPage,
    isLoading,
    hasLoaded: studentsResponse !== null,
    errorMessage,
    updateSearchTerm,
    updateSelectedCourseId,
    updateCurrentPage: setCurrentPage,
    retryLoading,
  };
}
