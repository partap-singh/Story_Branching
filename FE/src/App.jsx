import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import StoriesLibraryPage from './pages/StoriesLibraryPage';
import PlayStoryPage from './pages/PlayStoryPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import StoryStudioPage from './pages/StoryStudioPage';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'Admin') return <Navigate to="/stories" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/Landing.html" element={<Navigate to="/" replace />} />
          <Route path="/index.html" element={<Navigate to="/" replace />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/pages/auth/login.html" element={<Navigate to="/login" replace />} />

          <Route path="/signup" element={<SignupPage />} />
          <Route path="/pages/auth/signup.html" element={<Navigate to="/signup" replace />} />

          <Route
            path="/stories"
            element={
              <ProtectedRoute>
                <StoriesLibraryPage />
              </ProtectedRoute>
            }
          />
          <Route path="/pages/reader/stories.html" element={<Navigate to="/stories" replace />} />

          <Route
            path="/play"
            element={
              <ProtectedRoute>
                <PlayStoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/play/:id"
            element={
              <ProtectedRoute>
                <PlayStoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pages/reader/play.html"
            element={
              <ProtectedRoute>
                <PlayStoryPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route path="/pages/admin/admin.html" element={<Navigate to="/admin" replace />} />

          <Route
            path="/studio"
            element={
              <ProtectedRoute>
                <StoryStudioPage />
              </ProtectedRoute>
            }
          />
          <Route path="/pages/admin/add_stories.html" element={<Navigate to="/studio" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
