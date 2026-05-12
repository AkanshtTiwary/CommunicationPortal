import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// Layouts
import ProtectedLayout from './layouts/ProtectedLayout';

// Auth guard
import ProtectedRoute from './components/ProtectedRoute';

// Auth pages
import LoginPage from './pages/auth/LoginPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersPage from './pages/admin/UsersPage';
import StudentsPage from './pages/admin/StudentsPage';

// Teacher pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherUpdatesPage from './pages/teacher/TeacherUpdatesPage';
import TeacherMeetingsPage from './pages/teacher/TeacherMeetingsPage';

// Parent pages
import ParentDashboard from './pages/parent/ParentDashboard';
import ParentProgressPage from './pages/parent/ParentProgressPage';
import ParentMeetingsPage from './pages/parent/ParentMeetingsPage';

// Shared pages
import MessagesPage from './pages/messages/MessagesPage';

// Auth store
import useAuthStore from './stores/authStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30000,
    },
  },
});

/**
 * App Root — React Router v6 setup with role-based routing.
 */
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected routes with sidebar layout */}
          <Route element={
            <ProtectedRoute allowedRoles={['admin', 'teacher', 'parent']}>
              <ProtectedLayout />
            </ProtectedRoute>
          }>
            {/* Admin routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><UsersPage /></ProtectedRoute>} />
            <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><StudentsPage /></ProtectedRoute>} />

            {/* Teacher routes */}
            <Route path="/teacher" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
            <Route path="/teacher/updates" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherUpdatesPage /></ProtectedRoute>} />
            <Route path="/teacher/meetings" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherMeetingsPage /></ProtectedRoute>} />

            {/* Parent routes */}
            <Route path="/parent" element={<ProtectedRoute allowedRoles={['parent']}><ParentDashboard /></ProtectedRoute>} />
            <Route path="/parent/progress" element={<ProtectedRoute allowedRoles={['parent']}><ParentProgressPage /></ProtectedRoute>} />
            <Route path="/parent/meetings" element={<ProtectedRoute allowedRoles={['parent']}><ParentMeetingsPage /></ProtectedRoute>} />

            {/* Shared routes */}
            <Route path="/messages" element={<ProtectedRoute allowedRoles={['teacher', 'parent']}><MessagesPage /></ProtectedRoute>} />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
    </QueryClientProvider>
  );
}

/** Redirects authenticated users to their role-specific dashboard */
function RootRedirect() {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const dashboardMap = { admin: '/admin', teacher: '/teacher', parent: '/parent' };
  return <Navigate to={dashboardMap[user?.role] || '/login'} replace />;
}
