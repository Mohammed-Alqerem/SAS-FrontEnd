import apiClient from './axiosClient';

export async function getTeacherStudents({
  search,
  courseId,
  page,
  pageSize,
  signal,
}) {
  const queryParameters = {
    page,
    pageSize,
  };

  const normalizedSearchTerm = search.trim();
  if (normalizedSearchTerm) {
    queryParameters.search = normalizedSearchTerm;
  }

  if (courseId !== null) {
    queryParameters.courseId = courseId;
  }

  const response = await apiClient.get('api/Teacher/students', {
    params: queryParameters,
    signal,
  });

  return response.data;
}
