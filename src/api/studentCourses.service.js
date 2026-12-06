import apiClient from './axiosClient';

export async function getStudentCourses({ signal }) {
  const response = await apiClient.get('api/Courses', { signal });
  return response.data;
}

export async function getStudentCourseDetails({ courseId, signal }) {
  const response = await apiClient.get(`api/Courses/${courseId}/details`, { signal });
  return response.data;
}

export async function getStudentCourseAttendance({ courseId, signal }) {
  const response = await apiClient.get(`api/Courses/${courseId}/attendance`, { signal });
  return response.data;
}
