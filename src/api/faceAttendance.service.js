import apiClient from './axiosClient';
import { FACE_VERIFICATION_REQUEST_TIMEOUT_MS } from '@/constants/attendance';

export async function getFaceEnrollment({ signal } = {}) {
  const response = await apiClient.get('api/Student/face-enrollment', { signal });
  return response.data;
}

export async function submitFaceEnrollment({ imageFile }) {
  const enrollmentFormData = new FormData();
  enrollmentFormData.append('image', imageFile);

  const response = await apiClient.post('api/Student/face-enrollment', enrollmentFormData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function replaceFaceEnrollment({ imageFile }) {
  const enrollmentFormData = new FormData();
  enrollmentFormData.append('image', imageFile);

  const response = await apiClient.put('api/Student/face-enrollment', enrollmentFormData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function getFaceEnrollmentPhotoBlob({ signal } = {}) {
  const response = await apiClient.get('api/Student/face-enrollment/photo', {
    responseType: 'blob',
    signal,
  });
  return response.data;
}

export async function verifyFace({ probeImageBase64 }) {
  const response = await apiClient.post('api/attendance/face/verify', { probeImageBase64 }, {
    timeout: FACE_VERIFICATION_REQUEST_TIMEOUT_MS,
  });
  return response.data;
}

export async function submitScan({ sessionPayload, facePassToken, latitude, longitude }) {
  const response = await apiClient.post('api/attendance/scan', {
    sessionPayload,
    facePassToken,
    latitude: latitude ?? null,
    longitude: longitude ?? null,
  });
  return response.data;
}
