export const ALLOWED_FACE_IMAGE_EXTENSIONS = Object.freeze(['.png', '.jpg', '.jpeg']);
export const FACE_IMAGE_INPUT_ACCEPT = ALLOWED_FACE_IMAGE_EXTENSIONS.join(',');
export const MAX_FACE_IMAGE_BYTES = 5 * 1024 * 1024;

export const FACE_CAPTURE_MAX_DIMENSION_PX = 640;
export const FACE_CAPTURE_JPEG_QUALITY = 0.8;

export const QR_SCAN_INTERVAL_MS = 400;
export const QR_SCAN_MAX_DIMENSION_PX = 720;

export const FACE_VERIFICATION_REQUEST_TIMEOUT_MS = 20_000;

export const GEOLOCATION_OPTIONS = Object.freeze({
  enableHighAccuracy: true,
  timeout: 10_000,
  maximumAge: 0,
});

export const ATTENDANCE_SESSION_STATUS = Object.freeze({
  OPEN: 'Open',
  ENDED: 'Ended',
});

export const SCAN_RESULT_STATUS = Object.freeze({
  PRESENT: 'present',
  ABSENT: 'absent',
});

export const DEFAULT_ROTATION_SECONDS = 30;
export const DEFAULT_GEOFENCE_RADIUS_METERS = 100;
