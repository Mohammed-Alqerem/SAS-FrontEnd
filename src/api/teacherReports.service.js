import apiClient from './axiosClient';

export async function getTeacherReports({ courseId, page, pageSize, signal }) {
  const queryParameters = {
    page,
    pageSize,
  };

  if (courseId !== null) {
    queryParameters.courseId = courseId;
  }

  const response = await apiClient.get('api/Teacher/reports', {
    params: queryParameters,
    signal,
  });

  return response.data;
}
