import apiClient from './axiosClient';
import { downloadAndSaveFile } from './downloadBlob';

export async function getCourseExcuses({ courseId, status, signal }) {
  const response = await apiClient.get(`api/Teacher/courses/${courseId}/excuses`, {
    params: status ? { status } : undefined,
    signal,
  });
  return response.data;
}

export async function getExcuseDetail({ excuseId, signal }) {
  const response = await apiClient.get(`api/Teacher/excuses/${excuseId}`, { signal });
  return response.data;
}

export async function reviewExcuse({ excuseId, decision, note }) {
  const response = await apiClient.post(`api/Teacher/excuses/${excuseId}/decision`, {
    decision,
    note: note ?? null,
  });
  return response.data;
}

export async function downloadTeacherExcuseDocument({ excuseId, excuseDocument, signal }) {
  await downloadAndSaveFile({
    url: `api/Teacher/excuses/${excuseId}/documents/${excuseDocument.id}`,
    fileName: excuseDocument.fileName,
    signal,
  });
}
