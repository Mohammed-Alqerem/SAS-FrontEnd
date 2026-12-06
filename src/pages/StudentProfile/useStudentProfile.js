import { useEffect, useState } from 'react';
import {
  getStudentProfile,
  updateStudentProfile,
} from '@/api/studentProfile.service';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PROFILE_FIELD_LIMITS = Object.freeze({
  name: 200,
  email: 256,
  phoneNumber: 50,
  grade: 100,
});

function createProfileDraft(profile) {
  return {
    name: profile?.name ?? '',
    email: profile?.email ?? '',
    phoneNumber: profile?.phoneNumber ?? '',
    grade: profile?.grade ?? '',
  };
}

function validateProfileDraft(profileDraft) {
  const errors = {};

  if (!profileDraft.name.trim()) {
    errors.name = 'Name is required.';
  }

  if (!profileDraft.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_PATTERN.test(profileDraft.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  const fieldLabels = {
    name: 'Name',
    email: 'Email',
    phoneNumber: 'Phone number',
    grade: 'Grade',
  };

  Object.entries(fieldLabels).forEach(([fieldName, fieldLabel]) => {
    if (profileDraft[fieldName].length > PROFILE_FIELD_LIMITS[fieldName]) {
      errors[fieldName] = `${fieldLabel} cannot exceed ${PROFILE_FIELD_LIMITS[fieldName]} characters.`;
    }
  });

  return errors;
}

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (requestError.response?.status === 403) {
    return 'Your account does not have permission to manage this student profile.';
  }

  return requestError.response?.data?.detail
    ?? requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

export function useStudentProfile() {
  const [profile, setProfile] = useState(null);
  const [profileDraft, setProfileDraft] = useState(createProfileDraft());
  const [validationErrors, setValidationErrors] = useState({});
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [saveErrorMessage, setSaveErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [reloadRequest, setReloadRequest] = useState(0);

  useEffect(function loadStudentProfile() {
    const abortController = new AbortController();

    async function requestStudentProfile() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const studentProfile = await getStudentProfile({
          signal: abortController.signal,
        });

        setProfile(studentProfile);
        setProfileDraft(createProfileDraft(studentProfile));
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setErrorMessage(getErrorMessage(
            requestError,
            'Your profile could not be loaded. Please try again.',
          ));
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    requestStudentProfile();

    return function cancelProfileRequest() {
      abortController.abort();
    };
  }, [reloadRequest]);

  function openEditDialog() {
    setProfileDraft(createProfileDraft(profile));
    setValidationErrors({});
    setSaveErrorMessage('');
    setSuccessMessage('');
    setIsEditDialogOpen(true);
  }

  function closeEditDialog() {
    if (isSaving) {
      return;
    }

    setProfileDraft(createProfileDraft(profile));
    setValidationErrors({});
    setSaveErrorMessage('');
    setIsEditDialogOpen(false);
  }

  function updateDraftField(fieldName, fieldValue) {
    setProfileDraft((currentDraft) => ({
      ...currentDraft,
      [fieldName]: fieldValue,
    }));
    setValidationErrors((currentErrors) => {
      if (!currentErrors[fieldName]) {
        return currentErrors;
      }

      const updatedErrors = { ...currentErrors };
      delete updatedErrors[fieldName];
      return updatedErrors;
    });
    setSaveErrorMessage('');
  }

  async function saveProfile() {
    const draftValidationErrors = validateProfileDraft(profileDraft);
    if (Object.keys(draftValidationErrors).length > 0) {
      setValidationErrors(draftValidationErrors);
      return;
    }

    setIsSaving(true);
    setSaveErrorMessage('');
    setSuccessMessage('');

    try {
      const updatedProfile = await updateStudentProfile({
        name: profileDraft.name.trim(),
        email: profileDraft.email.trim(),
        phoneNumber: profileDraft.phoneNumber.trim() || null,
        grade: profileDraft.grade.trim(),
      });

      setProfile(updatedProfile);
      setProfileDraft(createProfileDraft(updatedProfile));
      setIsEditDialogOpen(false);
      setSuccessMessage('Your profile was updated successfully.');
    } catch (requestError) {
      setSaveErrorMessage(getErrorMessage(
        requestError,
        'Your profile could not be updated. Please try again.',
      ));
    } finally {
      setIsSaving(false);
    }
  }

  return {
    profile,
    profileDraft,
    validationErrors,
    isEditDialogOpen,
    isLoading,
    isSaving,
    errorMessage,
    saveErrorMessage,
    successMessage,
    profileFieldLimits: PROFILE_FIELD_LIMITS,
    openEditDialog,
    closeEditDialog,
    updateDraftField,
    saveProfile,
    retryLoading: () => setReloadRequest((requestNumber) => requestNumber + 1),
    clearSuccessMessage: () => setSuccessMessage(''),
  };
}
