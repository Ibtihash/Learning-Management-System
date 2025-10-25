import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import PublicLayout from './components/PublicLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageCourses from './pages/admin/ManageCourses';
import ManageTeacherCourses from './pages/teacher/ManageTeacherCourses';
import ManageTeacherAssignments from './pages/teacher/ManageTeacherAssignments';
import ManageTeacherGrades from './pages/teacher/ManageTeacherGrades';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import MyCourses from './pages/student/MyCourses';
import MyAssignments from './pages/student/MyAssignments';
import MyGrades from './pages/student/MyGrades';
import MarkAttendance from './pages/teacher/MarkAttendance';
import ManageQuizzes from './pages/teacher/ManageQuizzes';
import MyQuizzes from './pages/student/MyQuizzes';
import AttendanceSheet from './pages/teacher/AttendanceSheet';
import ViewSubmissions from './pages/teacher/ViewSubmissions';
import ViewQuizSubmissions from './pages/teacher/ViewQuizSubmissions';
import { useAuth } from './context/AuthContext';

const App = () => {
  const { user, loading } = useAuth();
  
  const dashboardPath = user ? `/${user.role}/dashboard` : '/login';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
        <span className="ml-4 text-gray-600 font-medium">Loading application...</span>
      </div>
    );
  }

  return (
    <div className="font-sans bg-gray-50 min-h-screen">
      <Toaster position="top-right" />
      <Routes>
        
        {/* Public routes with Navbar */}
        <Route element={<PublicLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        {/* Set default route to Signup */}
        <Route path="/" element={<Navigate to="/signup" replace />} />

        {/* Dashboard Routes (No public Navbar here) */}
        <Route path="/dashboard" element={<Navigate to={dashboardPath} replace />} />
        
        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/courses" element={<ManageCourses />} />
        </Route>

        {/* Teacher Routes */}
        <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
          <Route path="/teacher/courses" element={<ManageTeacherCourses />} />
          <Route path="/teacher/assignments" element={<ManageTeacherAssignments />} />
          {/* ManageTeacherGrades now handles both assignments and quizzes */}
          <Route path="/teacher/grades" element={<ManageTeacherGrades />} /> 
          <Route path="/teacher/attendance" element={<MarkAttendance />} />
          <Route path="/teacher/attendance-sheet" element={<AttendanceSheet />} />
          <Route path="/teacher/quizzes" element={<ManageQuizzes />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
          <Route path="/teacher/assignments/:assignmentId/submissions" element={<ViewSubmissions />} />
          <Route path="/teacher/quizzes/:quizId/submissions" element={<ViewQuizSubmissions />} />
        </Route>

        {/* Student Routes */}
        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/courses" element={<MyCourses />} />
          <Route path="/student/assignments" element={<MyAssignments />} />
          <Route path="/student/grades" element={<MyGrades />} />
          <Route path="/student/quizzes" element={<MyQuizzes />} />
        </Route>

      </Routes>
    </div>
  );
};

export default App;