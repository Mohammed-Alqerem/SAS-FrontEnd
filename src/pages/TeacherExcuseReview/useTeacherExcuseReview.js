import { useEffect, useState } from 'react';
import {
  downloadTeacherExcuseDocument,
  getCourseExcuses,
  getExcuseDetail,
  reviewExcuse,
} from '@/api/teacherExcuses.service';

const STATUS_FILTERS = ['Pending', 'Accepted', 'Rejected', 'All'];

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

function describeDecision(decision, updatedDetail) {
  if (decision === 'Reject') {
    return 'Excuse rejected.';
  }

  return updatedDetail.enrollmentStatus === 'Withdrawn'
    ? 'Excuse accepted. The student is still above the absence threshold and stays withdrawn.'
    : 'Excuse accepted. The student is back below the threshold and is now Active.';
}

export function useTeacherExcuseReview(initialCourseId) {
  const [selectedCourseId, setSelectedCourseId] = useState(() => initialCourseId ?? '');
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [reloadRequest, setReloadRequest] = useState(0);

  const [excuses, setExcuses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [selectedExcuseId, setSelectedExcuseId] = useState(null);
  const [detailReloadRequest, setDetailReloadRequest] = useState(0);
  const [detail, setDetail] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailErrorMessage, setDetailErrorMessage] = useState('');

  const [isDeciding, setIsDeciding] = useState(false);
  const [decisionErrorMessage, setDecisionErrorMessage] = useState('');
  const [decisionMessage, setDecisionMessage] = useState('');
  const [downloadErrorMessage, setDownloadErrorMessage] = useState('');

  useEffect(function loadCourseExcuses() {
    if (!selectedCourseId) {
      return undefined;
    }

    const abortController = new AbortController();

    async function requestCourseExcuses() {
      setIsLoading(true);
      setErrorMessage('');
      setExcuses([]);

      try {
        const excusesResponse = await getCourseExcuses({
          courseId: selectedCourseId,
          status: statusFilter,
          signal: abortController.signal,
        });
        setExcuses(excusesResponse);
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setErrorMessage(getErrorMessage(
            requestError,
            'Excuse requests could not be loaded. Please try again.',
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
  }, [selectedCourseId, statusFilter, reloadRequest]);

  useEffect(function loadExcuseDetail() {
    if (!selectedExcuseId) {
      return undefined;
    }

    const abortController = new AbortController();

    async function requestExcuseDetail() {
      setIsDetailLoading(true);
      setDetailErrorMessage('');
      setDecisionErrorMessage('');

      try {
        const detailResponse = await getExcuseDetail({
          excuseId: selectedExcuseId,
          signal: abortController.signal,
        });
        setDetail(detailResponse);
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setDetail(null);
          setDetailErrorMessage(getErrorMessage(
            requestError,
            'This excuse could not be loaded.',
          ));
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsDetailLoading(false);
        }
      }
    }

    requestExcuseDetail();

    return function cancelExcuseDetailRequest() {
      abortController.abort();
    };
  }, [selectedExcuseId, detailReloadRequest]);

  function openDetail(excuseId) {
    setDetail(null);
    setSelectedExcuseId(excuseId);
  }

  function closeDetail() {
    if (isDeciding) {
      return;
    }

    setSelectedExcuseId(null);
    setDetail(null);
    setDetailErrorMessage('');
    setDecisionErrorMessage('');
  }

  async function decide({ decision, note }) {
    if (!selectedExcuseId) {
      return;
    }

    setIsDeciding(true);
    setDecisionErrorMessage('');
    setDecisionMessage('');

    try {
      const updatedDetail = await reviewExcuse({ excuseId: selectedExcuseId, decision, note });
      setDetail(updatedDetail);
      setReloadRequest((requestNumber) => requestNumber + 1);
      setDecisionMessage(describeDecision(decision, updatedDetail));
    } catch (requestError) {
      setDecisionErrorMessage(getErrorMessage(
        requestError,
        'The decision could not be saved. Please try again.',
      ));
    } finally {
      setIsDeciding(false);
    }
  }

  async function downloadDocument(excuseDocument) {
    if (!selectedExcuseId) {
      return;
    }

    setDownloadErrorMessage('');

    try {
      await downloadTeacherExcuseDocument({ excuseId: selectedExcuseId, excuseDocument });
    } catch {
      setDownloadErrorMessage('That document could not be downloaded. Please try again.');
    }
  }

  return {
    statusFilters: STATUS_FILTERS,
    selectedCourseId,
    statusFilter,
    excuses,
    isLoading,
    errorMessage,
    selectedExcuseId,
    detail,
    isDetailLoading,
    detailErrorMessage,
    isDeciding,
    decisionErrorMessage,
    decisionMessage,
    downloadErrorMessage,
    selectCourse: setSelectedCourseId,
    selectStatus: setStatusFilter,
    retryLoading: () => setReloadRequest((requestNumber) => requestNumber + 1),
    retryDetail: () => setDetailReloadRequest((requestNumber) => requestNumber + 1),
    openDetail,
    closeDetail,
    decide,
    downloadDocument,
    clearDecisionMessage: () => setDecisionMessage(''),
    clearDownloadError: () => setDownloadErrorMessage(''),
  };
}
