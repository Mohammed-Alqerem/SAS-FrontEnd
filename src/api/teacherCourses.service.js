import apiClient from './axiosClient';

export async function getTeacherCourses({ search, page, pageSize, signal }) {
  const queryParameters = {
    page,
    pageSize,
  };

  const normalizedSearchTerm = search.trim();
  if (normalizedSearchTerm) {
    queryParameters.search = normalizedSearchTerm;
  }

  const response = await apiClient.get('api/Teacher/courses', {
    params: queryParameters,
    signal,
  });

  return response.data;
}

export async function getTeacherCourseDetails({ courseId, signal }) {
  const response = await apiClient.get(`api/Teacher/courses/${courseId}/details`, { signal });
  return response.data;
}
