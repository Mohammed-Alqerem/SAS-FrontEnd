import apiClient from './axiosClient';

export async function getCourseAttendanceForDate({ courseId, date, signal }) {
  const response = await apiClient.get(`api/Teacher/courses/${courseId}/attendance`, {
    params: { date },
    signal,
  });
  return response.data;
}

export async function recordAttendance({ courseId, studentId, date, isAbsent, notes }) {
  const response = await apiClient.post(`api/Teacher/courses/${courseId}/attendance`, {
    studentId,
    date,
    isAbsent,
    notes: notes ?? null,
  });
  return response.data;
}

export async function updateAttendance({ courseId, attendanceId, isAbsent, notes }) {
  const response = await apiClient.put(
    `api/Teacher/courses/${courseId}/attendance/${attendanceId}`,
    { isAbsent, notes: notes ?? null },
  );
  return response.data;
}

export async function deleteAttendance({ courseId, attendanceId }) {
  await apiClient.delete(`api/Teacher/courses/${courseId}/attendance/${attendanceId}`);
}

export async function getCourseAttendanceExport({ courseId, from, to, signal }) {
  const response = await apiClient.get(`api/Teacher/courses/${courseId}/attendance/export`, {
    params: { from, to, format: 'json' },
    signal,
  });
  return response.data;
}
