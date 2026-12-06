import apiClient from './axiosClient';

export async function getStudentAttendanceSummary({ signal }) {
  const response = await apiClient.get('api/Student/dashboard/attendance-summary', { signal });
  return response.data;
}

export async function getStudentAttendanceRate({ signal }) {
  const response = await apiClient.get('api/Student/dashboard/attendance-rate', { signal });
  return response.data;
}

export async function getStudentTodaySessions({ date, signal }) {
  const response = await apiClient.get('api/Student/dashboard/today-sessions', {
    params: { date },
    signal,
  });

  return response.data;
}
