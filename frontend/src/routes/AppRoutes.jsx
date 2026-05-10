import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/protectedRoute/ProtectedRoute';
import Login from '../pages/login/Login';
import Dashboard from '../pages/dashboard/Dashboard';
import Users from '../pages/users/Users';
import CredentialProvisioning from '../pages/credentials/CredentialProvisioning';
import ProfilePage from '../pages/profile/ProfilePage';
import ConfigurationPage from '../pages/configurations/ConfigurationPage';
import MyDsrPage from '../pages/dsr/MyDsrPage';
import DsrReviewPage from '../pages/dsr/DsrReviewPage';
import DsrHrReviewPage from '../pages/dsr/DsrHrReviewPage';
import MyHolidaysPage from '../pages/holidays/MyHolidaysPage';
import MyLeavesPage from '../pages/leaves/MyLeavesPage';
import LeaveReviewPage from '../pages/leaves/LeaveReviewPage';
import LeaveHrReviewPage from '../pages/leaves/LeaveHrReviewPage';
import Unauthorized from '../pages/unauthorized/Unauthorized';
import NotFound from '../pages/notfound/NotFound';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/loader/Loader';

const AppRoutes = () => {
  const { isAuth, loading } = useContext(AuthContext);

  if (loading) {
    return <Loader />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route
        path="/login"
        element={isAuth ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      <Route path="/" element={<MainLayout />}>
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="users"
          element={
            <ProtectedRoute requiredPermissionKey="USER_GET_ALL">
              <Users />
            </ProtectedRoute>
          }
        />

        <Route
          path="credentials"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_CREDENTIALS">
              <CredentialProvisioning />
            </ProtectedRoute>
          }
        />

        <Route
          path="configurations"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_CREDENTIALS">
              <ConfigurationPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="my-profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="profile/:userId"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_USERS">
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="my-dsr"
          element={
            <ProtectedRoute>
              <MyDsrPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="my-holidays"
          element={
            <ProtectedRoute>
              <MyHolidaysPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="my-leaves"
          element={
            <ProtectedRoute>
              <MyLeavesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="dsr-review"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_DSR_REVIEW">
              <DsrReviewPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="dsr-hr-review"
          element={
            <ProtectedRoute requiredPermissionKey="DSR_VIEW_ALL">
              <DsrHrReviewPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="leave-review"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_LEAVE_REVIEW">
              <LeaveReviewPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="leave-hr-review"
          element={
            <ProtectedRoute requiredPermissionKey="LEAVE_VIEW_ALL">
              <LeaveHrReviewPage />
            </ProtectedRoute>
          }
        />

        <Route path="unauthorized" element={<Unauthorized />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
