import { useEffect, useState } from 'react';
import { getTeacherReports } from '@/api/teacherReports.service';
import { getTeacherCourses } from '@/api/teacherCourses.service';
import { getCourseExcuses } from '@/api/teacherExcuses.service';

const AT_RISK_STUDENTS_PAGE_SIZE = 10;
const MAXIMUM_REPORT_PAGE_SIZE = 100;
const MAXIMUM_COURSE_PAGE_SIZE = 100;
const EMPTY_REPORT_SUMMARY = Object.freeze({
  totalStudents: 0,
  averageAttendanceRate: 0,
  atRiskStudentCount: 0,
  totalSessions: 0,
});

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (requestError.response?.status === 403) {
    return 'Your account does not have permission to view the teacher dashboard.';
  }

  return requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

async function fetchAllAtRiskStudents(courseId) {
  const firstPageResponse = await getTeacherReports({
    courseId,
    page: 1,
    pageSize: MAXIMUM_REPORT_PAGE_SIZE,
  });
  const atRiskItems = [...firstPageResponse.atRiskStudents.items];

  for (let page = 2; page <= firstPageResponse.atRiskStudents.totalPages; page += 1) {
    const pageResponse = await getTeacherReports({
      courseId,
      page,
      pageSize: MAXIMUM_REPORT_PAGE_SIZE,
    });
    atRiskItems.push(...pageResponse.atRiskStudents.items);
  }

  return atRiskItems;
}

export function useTeacherDashboard() {
  const [reportsResponse, setReportsResponse] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadRequest, setReloadRequest] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportErrorMessage, setExportErrorMessage] = useState('');
  const [pendingExcuseCount, setPendingExcuseCount] = useState(null);

  useEffect(function loadTeacherDashboard() {
    const abortController = new AbortController();

    async function requestTeacherDashboard() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const teacherReportsResponse = await getTeacherReports({
          courseId: selectedCourseId,
          page: currentPage,
          pageSize: AT_RISK_STUDENTS_PAGE_SIZE,
          signal: abortController.signal,
        });

        setReportsResponse(teacherReportsResponse);
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setErrorMessage(getErrorMessage(
            requestError,
            'Your dashboard could not be loaded. Please try again.',
          ));
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    requestTeacherDashboard();

    return function cancelDashboardRequest() {
      abortController.abort();
    };
  }, [currentPage, reloadRequest, selectedCourseId]);

  const reportCourseIdsKey = (reportsResponse?.courses ?? [])
    .map((course) => course.id)
    .join(',');

  useEffect(function loadPendingExcuseCount() {
    if (!reportCourseIdsKey) {
      return undefined;
    }

    const abortController = new AbortController();
    const courseIds = reportCourseIdsKey.split(',').map(Number);

    async function requestPendingExcuseCount() {
      try {
        const perCourseCounts = await Promise.all(courseIds.map((courseId) => getCourseExcuses({
          courseId,
          status: 'Pending',
          signal: abortController.signal,
        })
          .then((pendingExcuses) => pendingExcuses.length)
          .catch(() => 0)));

        if (!abortController.signal.aborted) {
          setPendingExcuseCount(perCourseCounts.reduce((total, count) => total + count, 0));
        }
      } catch {
        if (!abortController.signal.aborted) {
          setPendingExcuseCount(null);
        }
      }
    }

    requestPendingExcuseCount();

    return function cancelPendingExcuseCountRequest() {
      abortController.abort();
    };
  }, [reportCourseIdsKey]);

  function updateSelectedCourseId(nextCourseId) {
    setSelectedCourseId(nextCourseId);
    setCurrentPage(1);
  }

  function retryLoading() {
    setReloadRequest((requestNumber) => requestNumber + 1);
  }

  async function exportReport() {
    setIsExporting(true);
    setExportErrorMessage('');

    try {
      const [{ downloadTeacherDashboardWorkbook }, allAtRiskStudents, coursePerformanceResponse] = await Promise.all([
        import('./exportDashboardReport'),
        fetchAllAtRiskStudents(selectedCourseId),
        getTeacherCourses({ search: '', page: 1, pageSize: MAXIMUM_COURSE_PAGE_SIZE }),
      ]);

      const courses = reportsResponse?.courses ?? [];
      const selectedCourse = courses.find((course) => course.id === selectedCourseId) ?? null;
      const relevantCoursePerformance = selectedCourseId
        ? coursePerformanceResponse.items.filter((course) => course.id === selectedCourseId)
        : coursePerformanceResponse.items;

      await downloadTeacherDashboardWorkbook({
        summary: reportsResponse?.summary ?? EMPTY_REPORT_SUMMARY,
        atRiskAttendanceThreshold: reportsResponse?.atRiskAttendanceThreshold ?? 75,
        selectedCourse,
        courses: relevantCoursePerformance,
        atRiskStudents: allAtRiskStudents,
      });
    } catch (requestError) {
      setExportErrorMessage(getErrorMessage(
        requestError,
        'The analytics export could not be generated. Please try again.',
      ));
    } finally {
      setIsExporting(false);
    }
  }

  return {
    courses: reportsResponse?.courses ?? [],
    summary: reportsResponse?.summary ?? EMPTY_REPORT_SUMMARY,
    atRiskStudents: reportsResponse?.atRiskStudents?.items ?? [],
    atRiskStudentCount: reportsResponse?.atRiskStudents?.totalCount ?? 0,
    totalPages: reportsResponse?.atRiskStudents?.totalPages ?? 0,
    atRiskAttendanceThreshold: reportsResponse?.atRiskAttendanceThreshold ?? 75,
    selectedCourseId,
    currentPage,
    isLoading,
    hasLoaded: reportsResponse !== null,
    errorMessage,
    updateSelectedCourseId,
    updateCurrentPage: setCurrentPage,
    retryLoading,
    isExporting,
    exportErrorMessage,
    exportReport,
    pendingExcuseCount,
  };
}
