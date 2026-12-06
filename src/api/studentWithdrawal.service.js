import apiClient from './axiosClient';
import { downloadAndSaveFile } from './downloadBlob';

export async function getStudentWithdrawalCase({ courseId, signal }) {
  const response = await apiClient.get(`api/Courses/${courseId}/withdrawal`, { signal });
  return response.data;
}

export async function getStudentCourseExcuses({ courseId, signal }) {
  const response = await apiClient.get(`api/Courses/${courseId}/excuses`, { signal });
  return response.data;
}

export async function submitStudentExcuse({ courseId, attendanceId, justification, files }) {
  const excuseFormData = new FormData();
  excuseFormData.append('AttendanceId', String(attendanceId));
  excuseFormData.append('Justification', justification);
  (files ?? []).forEach((file) => excuseFormData.append('Documents', file));

  const response = await apiClient.post(
    `api/Courses/${courseId}/excuses`,
    excuseFormData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );

  return response.data;
}

export async function downloadStudentExcuseDocument({ courseId, excuseId, excuseDocument, signal }) {
  await downloadAndSaveFile({
    url: `api/Courses/${courseId}/excuses/${excuseId}/documents/${excuseDocument.id}`,
    fileName: excuseDocument.fileName,
    signal,
  });
}
