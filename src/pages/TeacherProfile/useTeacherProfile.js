import { useEffect, useState } from 'react';
import {
  getTeacherProfile,
  updateTeacherProfile,
} from '@/api/teacherProfile.service';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PROFILE_FIELD_LIMITS = Object.freeze({
  name: 200,
  professionalTitle: 100,
  department: 100,
  email: 256,
  phoneNumber: 50,
  officeLocation: 200,
  officeHours: 200,
  bio: 2000,
  expertiseCount: 20,
  expertiseItem: 100,
  expertiseCombined: 1000,
});

function createProfileDraft(profile) {
  return {
    name: profile?.name ?? '',
    professionalTitle: profile?.professionalTitle ?? '',
    department: profile?.department ?? '',
    email: profile?.email ?? '',
    phoneNumber: profile?.phoneNumber ?? '',
    officeLocation: profile?.officeLocation ?? '',
    officeHours: profile?.officeHours ?? '',
    bio: profile?.bio ?? '',
    expertise: profile?.expertise?.join(', ') ?? '',
  };
}

function parseExpertise(expertiseText) {
  return [...new Set(expertiseText
    .split(/[,;\n]/)
    .map((expertise) => expertise.trim())
    .filter(Boolean))];
}

function validateProfileDraft(profileDraft) {
  const validationErrors = {};

  if (!profileDraft.name.trim()) {
    validationErrors.name = 'Name is required.';
  }

  if (!profileDraft.email.trim()) {
    validationErrors.email = 'Email is required.';
  } else if (!EMAIL_PATTERN.test(profileDraft.email.trim())) {
    validationErrors.email = 'Enter a valid email address.';
  }

  const fieldLabels = {
    name: 'Name',
    professionalTitle: 'Professional title',
    department: 'Department',
    email: 'Email',
    phoneNumber: 'Phone number',
    officeLocation: 'Office location',
    officeHours: 'Office hours',
    bio: 'Biography',
  };

  Object.entries(fieldLabels).forEach(([fieldName, fieldLabel]) => {
    if (profileDraft[fieldName].length > PROFILE_FIELD_LIMITS[fieldName]) {
      validationErrors[fieldName] = `${fieldLabel} cannot exceed ${PROFILE_FIELD_LIMITS[fieldName]} characters.`;
    }
  });

  const expertise = parseExpertise(profileDraft.expertise);
  if (expertise.length > PROFILE_FIELD_LIMITS.expertiseCount) {
    validationErrors.expertise = `Add no more than ${PROFILE_FIELD_LIMITS.expertiseCount} areas of expertise.`;
  } else if (expertise.some((expertiseItem) => (
    expertiseItem.length > PROFILE_FIELD_LIMITS.expertiseItem
  ))) {
    validationErrors.expertise = `Each area of expertise cannot exceed ${PROFILE_FIELD_LIMITS.expertiseItem} characters.`;
  } else if (expertise.join(';').length > PROFILE_FIELD_LIMITS.expertiseCombined) {
    validationErrors.expertise = `Combined expertise cannot exceed ${PROFILE_FIELD_LIMITS.expertiseCombined} characters.`;
  }

  return validationErrors;
}

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (requestError.response?.status === 403) {
    return 'Your account does not have permission to manage this teacher profile.';
  }

  return requestError.response?.data?.detail
    ?? requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

export function useTeacherProfile() {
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

  useEffect(function loadTeacherProfile() {
    const abortController = new AbortController();

    async function requestTeacherProfile() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const teacherProfile = await getTeacherProfile({
          signal: abortController.signal,
        });

        setProfile(teacherProfile);
        setProfileDraft(createProfileDraft(teacherProfile));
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

    requestTeacherProfile();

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
      const updatedProfile = await updateTeacherProfile({
        name: profileDraft.name.trim(),
        professionalTitle: profileDraft.professionalTitle.trim(),
        department: profileDraft.department.trim(),
        email: profileDraft.email.trim(),
        phoneNumber: profileDraft.phoneNumber.trim(),
        officeLocation: profileDraft.officeLocation.trim(),
        officeHours: profileDraft.officeHours.trim(),
        bio: profileDraft.bio.trim(),
        expertise: parseExpertise(profileDraft.expertise),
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

  function retryLoading() {
    setReloadRequest((requestNumber) => requestNumber + 1);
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
    retryLoading,
    clearSuccessMessage: () => setSuccessMessage(''),
  };
}
