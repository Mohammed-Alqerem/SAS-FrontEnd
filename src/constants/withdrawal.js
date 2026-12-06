export const ABSENCE_THRESHOLD_PERCENT = 80;

export const EXCUSE_JUSTIFICATION_MAX_LENGTH = 2000;

export const MAX_EXCUSE_FILES = 5;
export const MAX_EXCUSE_FILE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_EXCUSE_FILE_EXTENSIONS = Object.freeze(['.pdf', '.png', '.jpg', '.jpeg']);
export const EXCUSE_FILE_INPUT_ACCEPT = ALLOWED_EXCUSE_FILE_EXTENSIONS.join(',');

export const ENROLLMENT_STATUS = Object.freeze({
  ACTIVE: 'Active',
  WITHDRAWN: 'Withdrawn',
});

export const EXCUSE_STATUS = Object.freeze({
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
});

export const EXCUSE_STATUS_CHIP_COLOR = Object.freeze({
  [EXCUSE_STATUS.PENDING]: 'warning',
  [EXCUSE_STATUS.ACCEPTED]: 'success',
  [EXCUSE_STATUS.REJECTED]: 'error',
});
