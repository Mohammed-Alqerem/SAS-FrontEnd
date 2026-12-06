import apiClient from './axiosClient';

export async function startAttendanceSession({
  courseId,
  sessionDate,
  geofenceRequired,
  teacherLatitude,
  teacherLongitude,
  geofenceRadiusMeters,
  rotationSeconds,
}) {
  const response = await apiClient.post(`api/Teacher/courses/${courseId}/attendance-sessions`, {
    sessionDate,
    geofenceRequired,
    teacherLatitude: teacherLatitude ?? null,
    teacherLongitude: teacherLongitude ?? null,
    geofenceRadiusMeters: geofenceRadiusMeters ?? null,
    rotationSeconds: rotationSeconds ?? null,
  });
  return response.data;
}

export async function getAttendanceSessionQr({ courseId, sessionId, signal }) {
  const response = await apiClient.get(
    `api/Teacher/courses/${courseId}/attendance-sessions/${sessionId}/qr`,
    { signal },
  );
  return response.data;
}

export async function endAttendanceSession({ courseId, sessionId }) {
  const response = await apiClient.post(
    `api/Teacher/courses/${courseId}/attendance-sessions/${sessionId}/end`,
  );
  return response.data;
}

export async function listAttendanceSessions({ courseId, status, signal }) {
  const response = await apiClient.get(`api/Teacher/courses/${courseId}/attendance-sessions`, {
    params: status ? { status } : undefined,
    signal,
  });
  return response.data;
}
