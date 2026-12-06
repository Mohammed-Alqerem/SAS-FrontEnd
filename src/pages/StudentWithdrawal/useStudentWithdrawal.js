import { useEffect, useState } from 'react';
import {
  downloadStudentExcuseDocument,
  getStudentWithdrawalCase,
  submitStudentExcuse,
} from '@/api/studentWithdrawal.service';
import {
  ALLOWED_EXCUSE_FILE_EXTENSIONS,
  EXCUSE_JUSTIFICATION_MAX_LENGTH,
  MAX_EXCUSE_FILE_BYTES,
  MAX_EXCUSE_FILES,
} from '@/constants/withdrawal';

const EMPTY_DRAFT = Object.freeze({
  selectedAttendanceId: '',
  justification: '',
  files: [],
});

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

function hasAllowedExtension(fileName) {
  const lowerCaseName = fileName.toLowerCase();
  return ALLOWED_EXCUSE_FILE_EXTENSIONS.some((extension) => lowerCaseName.endsWith(extension));
}

function validateExcuseDraft(draft) {
  const errors = {};

  if (!draft.selectedAttendanceId) {
    errors.attendance = 'Select the absence this excuse applies to.';
  }

  const trimmedJustification = draft.justification.trim();
  if (!trimmedJustification) {
    errors.justification = 'A written justification is required.';
  } else if (trimmedJustification.length > EXCUSE_JUSTIFICATION_MAX_LENGTH) {
    errors.justification = `The justification cannot exceed ${EXCUSE_JUSTIFICATION_MAX_LENGTH} characters.`;
  }

  if (draft.files.length > MAX_EXCUSE_FILES) {
    errors.files = `Attach at most ${MAX_EXCUSE_FILES} documents.`;
  } else {
    const rejectedFile = draft.files.find(
      (file) => file.size === 0
        || file.size > MAX_EXCUSE_FILE_BYTES
        || !hasAllowedExtension(file.name),
    );
    if (rejectedFile) {
      errors.files = 'Each document must be a non-empty PDF, PNG or JPG under 5 MB.';
    }
  }

  return errors;
}

function removeError(currentErrors, fieldName) {
  if (!currentErrors[fieldName]) {
    return currentErrors;
  }

  const nextErrors = { ...currentErrors };
  delete nextErrors[fieldName];
  return nextErrors;
}

export function useStudentWithdrawal(courseId) {
  const [caseState, setCaseState] = useState({
    withdrawalCase: null,
    isLoading: true,
    errorMessage: '',
    isNotWithdrawn: false,
  });
  const [reloadRequest, setReloadRequest] = useState(0);

  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorMessage, setSubmitErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [downloadErrorMessage, setDownloadErrorMessage] = useState('');

  useEffect(function loadWithdrawalCase() {
    const abortController = new AbortController();

    async function requestWithdrawalCase() {
      setCaseState((currentState) => ({ ...currentState, isLoading: true, errorMessage: '' }));

      try {
        const withdrawalCase = await getStudentWithdrawalCase({
          courseId,
          signal: abortController.signal,
        });
        setCaseState({
          withdrawalCase,
          isLoading: false,
          errorMessage: '',
          isNotWithdrawn: false,
        });
      } catch (requestError) {
        if (abortController.signal.aborted) {
          return;
        }

        if (requestError.response?.status === 404) {
          setCaseState({
            withdrawalCase: null,
            isLoading: false,
            errorMessage: '',
            isNotWithdrawn: true,
          });
          return;
        }

        setCaseState({
          withdrawalCase: null,
          isLoading: false,
          errorMessage: getErrorMessage(
            requestError,
            'The withdrawal details could not be loaded. Please try again.',
          ),
          isNotWithdrawn: false,
        });
      }
    }

    requestWithdrawalCase();

    return function cancelWithdrawalCaseRequest() {
      abortController.abort();
    };
  }, [courseId, reloadRequest]);

  function selectAbsence(attendanceId) {
    setDraft((currentDraft) => ({ ...currentDraft, selectedAttendanceId: attendanceId }));
    setFormErrors((currentErrors) => removeError(currentErrors, 'attendance'));
  }

  function changeJustification(justificationValue) {
    setDraft((currentDraft) => ({ ...currentDraft, justification: justificationValue }));
    setFormErrors((currentErrors) => removeError(currentErrors, 'justification'));
    setSubmitErrorMessage('');
  }

  function changeFiles(fileList) {
    setDraft((currentDraft) => ({ ...currentDraft, files: Array.from(fileList ?? []) }));
    setFormErrors((currentErrors) => removeError(currentErrors, 'files'));
  }

  function removeFile(fileIndex) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      files: currentDraft.files.filter((_, index) => index !== fileIndex),
    }));
  }

  async function submitExcuse() {
    const draftErrors = validateExcuseDraft(draft);
    if (Object.keys(draftErrors).length > 0) {
      setFormErrors(draftErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitErrorMessage('');
    setSuccessMessage('');

    try {
      await submitStudentExcuse({
        courseId,
        attendanceId: Number(draft.selectedAttendanceId),
        justification: draft.justification.trim(),
        files: draft.files,
      });
      setDraft(EMPTY_DRAFT);
      setFormErrors({});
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

  async function downloadDocument(excuseId, excuseDocument) {
    setDownloadErrorMessage('');

    try {
      await downloadStudentExcuseDocument({ courseId, excuseId, excuseDocument });
    } catch {
      setDownloadErrorMessage('That document could not be downloaded. Please try again.');
    }
  }

  return {
    ...caseState,
    draft,
    formErrors,
    isSubmitting,
    submitErrorMessage,
    successMessage,
    downloadErrorMessage,
    selectAbsence,
    changeJustification,
    changeFiles,
    removeFile,
    submitExcuse,
    downloadDocument,
    retryLoading: () => setReloadRequest((requestNumber) => requestNumber + 1),
    clearSuccessMessage: () => setSuccessMessage(''),
    clearDownloadError: () => setDownloadErrorMessage(''),
  };
}
