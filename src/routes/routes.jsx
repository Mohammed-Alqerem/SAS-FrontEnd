import { Routes, Route, Navigate } from 'react-router-dom';
import { ROLES } from '@/constants/roles';

import AuthLayout      from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute  from './ProtectedRoute';

import LoginPage         from '../pages/LoginPage/LoginPage';
import RegisterPage      from '../pages/RegisterPage/RegisterPage';
import StudentDashboard  from '../pages/StudentDashboard/StudentDashboard';
import StudentCourses    from '../pages/StudentCourses/StudentCourses';
import StudentWithdrawal from '../pages/StudentWithdrawal/StudentWithdrawal';
import StudentProfile    from '../pages/StudentProfile/StudentProfile';
import StudentTakeAttendance from '../pages/StudentTakeAttendance/StudentTakeAttendance';
import TeacherDashboard  from '../pages/TeacherDashboard/TeacherDashboard';
import TeacherAttendance from '../pages/TeacherAttendance/TeacherAttendance';
import TeacherCourses    from '../pages/TeacherCourses/TeacherCourses';
import TeacherStudents   from '../pages/TeacherStudents/TeacherStudents';
import TeacherExcuseReview from '../pages/TeacherExcuseReview/TeacherExcuseReview';
import TeacherProfile    from '../pages/TeacherProfile/TeacherProfile';
import NotFoundPage      from '../pages/NotFoundPage/NotFoundPage';

function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="/login" replace />} />

      <Route element={<AuthLayout />}>
        <Route path="login"    element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute requiredRole={ROLES.STUDENT} />}>
        <Route element={<DashboardLayout />}>
          <Route path="student/dashboard" element={<StudentDashboard />} />
          <Route path="student/courses" element={<StudentCourses />} />
          <Route path="student/courses/:courseId/withdrawal" element={<StudentWithdrawal />} />
          <Route path="student/take-attendance" element={<StudentTakeAttendance />} />
          <Route path="student/profile" element={<StudentProfile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute requiredRole={ROLES.TEACHER} />}>
        <Route element={<DashboardLayout />}>
          <Route path="teacher/dashboard"  element={<TeacherDashboard />} />
          <Route path="teacher/attendance" element={<TeacherAttendance />} />
          <Route path="teacher/courses"    element={<TeacherCourses />} />
          <Route path="teacher/students"   element={<TeacherStudents />} />
          <Route path="teacher/excuses"    element={<TeacherExcuseReview />} />
          <Route path="teacher/profile"    element={<TeacherProfile />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
