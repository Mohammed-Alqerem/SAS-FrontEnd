import apiClient from './axiosClient';

export async function getTeacherProfile({ signal }) {
  const response = await apiClient.get('api/Teacher/profile', { signal });
  return response.data;
}

export async function updateTeacherProfile(profileDetails) {
  const response = await apiClient.put('api/Teacher/profile', profileDetails);
  return response.data;
}
