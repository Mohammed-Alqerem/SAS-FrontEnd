import apiClient from './axiosClient';

export async function getStudentProfile({ signal }) {
  const response = await apiClient.get('api/Student/profile', { signal });
  return response.data;
}

export async function updateStudentProfile(profileDetails) {
  const response = await apiClient.put('api/Student/profile', profileDetails);
  return response.data;
}
