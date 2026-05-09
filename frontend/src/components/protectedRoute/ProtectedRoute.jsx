import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { PermissionContext } from '../../context/PermissionContext';
import { hasPermission, hasRelativePermission } from '../../utils/permission';
import Loader from '../loader/Loader';

const ProtectedRoute = ({
  children,
  requiredController,
  requiredAction,
  requiredPermissionKey,
}) => {
  const { isAuth, loading } = useContext(AuthContext);
  const { permissions, loadingPerms } = useContext(PermissionContext);

  if (loading || loadingPerms) {
    return <Loader />;
  }

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  if (requiredPermissionKey) {
    const allowedByKey = hasRelativePermission(permissions, requiredPermissionKey);
    if (!allowedByKey) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  if (requiredController && requiredAction) {
    const isAllowed = hasPermission(permissions, requiredController, requiredAction);
    if (!isAllowed) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
