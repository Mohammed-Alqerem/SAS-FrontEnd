import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getFaceEnrollment,
  getFaceEnrollmentPhotoBlob,
  replaceFaceEnrollment,
  submitFaceEnrollment,
} from '@/api/faceAttendance.service';
import { ALLOWED_FACE_IMAGE_EXTENSIONS, MAX_FACE_IMAGE_BYTES } from '@/constants/attendance';

function hasAllowedImageExtension(fileName) {
  const lowerCaseName = fileName.toLowerCase();
  return ALLOWED_FACE_IMAGE_EXTENSIONS.some((extension) => lowerCaseName.endsWith(extension));
}

function validatePhotoFile(file) {
  if (file.size === 0 || file.size > MAX_FACE_IMAGE_BYTES) {
    return 'The photo must be a non-empty PNG or JPG under 5 MB.';
  }

  if (!hasAllowedImageExtension(file.name)) {
    return 'The photo must be a PNG or JPG image.';
  }

  return null;
}

async function dataUriToFile(dataUri, fileName) {
  const response = await fetch(dataUri);
  const blob = await response.blob();
  return new File([blob], fileName, { type: blob.type });
}

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  return requestError.response?.data?.detail
    ?? requestError.response?.data?.message
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

export function useFaceEnrollment() {
  const [enrollment, setEnrollment] = useState(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorMessage, setSubmitErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [reloadRequest, setReloadRequest] = useState(0);
  const photoUrlRef = useRef('');

  useEffect(function loadFaceEnrollment() {
    const abortController = new AbortController();

    async function requestFaceEnrollment() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const faceEnrollmentStatus = await getFaceEnrollment({ signal: abortController.signal });
        if (abortController.signal.aborted) {
          return;
        }
        setEnrollment(faceEnrollmentStatus);

        if (faceEnrollmentStatus.isEnrolled) {
          const photoBlob = await getFaceEnrollmentPhotoBlob({ signal: abortController.signal });
          if (!abortController.signal.aborted) {
            const objectUrl = URL.createObjectURL(photoBlob);
            if (photoUrlRef.current) {
              URL.revokeObjectURL(photoUrlRef.current);
            }
            photoUrlRef.current = objectUrl;
            setPhotoUrl(objectUrl);
          }
        } else {
          photoUrlRef.current = '';
          setPhotoUrl('');
        }
      } catch (requestError) {
        if (!abortController.signal.aborted) {
          setErrorMessage(getErrorMessage(
            requestError,
            'Your profile photo status could not be loaded.',
          ));
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    requestFaceEnrollment();

    return function cancelFaceEnrollmentRequest() {
      abortController.abort();
    };
  }, [reloadRequest]);

  useEffect(() => () => {
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
    }
  }, []);

  const openDialog = useCallback(() => {
    setSubmitErrorMessage('');
    setIsDialogOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    if (isSubmitting) {
      return;
    }
    setIsDialogOpen(false);
  }, [isSubmitting]);

  async function submitPhoto(source) {
    const imageFile = source instanceof File
      ? source
      : await dataUriToFile(source, `profile-photo-${Date.now()}.jpg`);

    const validationError = validatePhotoFile(imageFile);
    if (validationError) {
      setSubmitErrorMessage(validationError);
      return;
    }

    const wasAlreadyEnrolled = Boolean(enrollment?.isEnrolled);

    setIsSubmitting(true);
    setSubmitErrorMessage('');

    try {
      if (wasAlreadyEnrolled) {
        await replaceFaceEnrollment({ imageFile });
      } else {
        await submitFaceEnrollment({ imageFile });
      }

      setIsDialogOpen(false);
      setSuccessMessage(wasAlreadyEnrolled
        ? 'Your profile photo was updated.'
        : 'Your profile photo was saved.');
      setReloadRequest((count) => count + 1);
    } catch (requestError) {
      setSubmitErrorMessage(getErrorMessage(
        requestError,
        'Your photo could not be saved. Please try again.',
      ));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    enrollment,
    photoUrl,
    isLoading,
    errorMessage,
    isDialogOpen,
    isSubmitting,
    submitErrorMessage,
    successMessage,
    openDialog,
    closeDialog,
    submitPhoto,
    clearSuccessMessage: () => setSuccessMessage(''),
  };
}
