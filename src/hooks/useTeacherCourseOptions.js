import { useEffect, useState } from 'react';
import { getTeacherCourses } from '@/api/teacherCourses.service';

export function useTeacherCourseOptions() {
  const [courseOptions, setCourseOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(function loadTeacherCourseOptions() {
    const abortController = new AbortController();

    async function requestCourseOptions() {
      try {
        const coursesResponse = await getTeacherCourses({
          search: '',
          page: 1,
          pageSize: 100,
          signal: abortController.signal,
        });
        setCourseOptions(coursesResponse.items ?? []);
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setErrorMessage(
            requestError.response?.data?.detail
              ?? requestError.response?.data?.title
              ?? 'Your courses could not be loaded. Please try again.',
          );
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    requestCourseOptions();

    return function cancelCourseOptionsRequest() {
      abortController.abort();
    };
  }, []);

  return {
    courseOptions,
    isCourseOptionsLoading: isLoading,
    courseOptionsErrorMessage: errorMessage,
  };
}
