import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { clearStoredPermissions, getStoredPermissions } from '../utils/permissionStorage';

export const PermissionContext = createContext();

export const PermissionProvider = ({ children }) => {
  const { isAuth, loading: authLoading } = useContext(AuthContext);
  const [permissions, setPermissions] = useState([]);
  const [loadingPerms, setLoadingPerms] = useState(true);

  useEffect(() => {
    // Wait until auth state is restored from localStorage/JWT.
    // Without this, refresh can briefly evaluate protected routes with empty permissions.
    if (authLoading) {
      setLoadingPerms(true);
      return;
    }

    const fetchPermissions = async () => {
      if (isAuth) {
        const cached = getStoredPermissions();
        setPermissions(cached);
        setLoadingPerms(false);
      } else {
        clearStoredPermissions();
        setPermissions([]);
        setLoadingPerms(false);
      }
    };

    fetchPermissions();
  }, [isAuth, authLoading]);

  return (
    <PermissionContext.Provider value={{ permissions, loadingPerms }}>
      {children}
    </PermissionContext.Provider>
  );
};
