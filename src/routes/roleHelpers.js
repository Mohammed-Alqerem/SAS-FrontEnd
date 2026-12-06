import { ROLES } from '@/constants/roles';

export function getRoleDashboard(roles = []) {
  if (roles.includes(ROLES.TEACHER)) return '/teacher/dashboard';
  if (roles.includes(ROLES.STUDENT)) return '/student/dashboard';
  return '/login';
}
