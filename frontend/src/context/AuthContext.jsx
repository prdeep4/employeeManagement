import React, { createContext, useState, useEffect } from 'react';
import { getDecodedToken, isAuthenticated, setToken, removeToken } from '../utils/auth';
import { clearStoredPermissions } from '../utils/permissionStorage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      if (isAuthenticated()) {
        const decoded = getDecodedToken();
        setUser({
          email: decoded.email || decoded.sub,
          userId: decoded.userId || decoded.id,
          userTypeId: decoded.userTypeId || decoded.role,
        });
        setIsAuth(true);
      } else {
        setUser(null);
        setIsAuth(false);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const loginUser = (token) => {
    setToken(token);
    const decoded = getDecodedToken();
    setUser({
      email: decoded.email || decoded.sub,
      userId: decoded.userId || decoded.id,
      userTypeId: decoded.userTypeId || decoded.role,
    });
    setIsAuth(true);
  };

  const logoutUser = () => {
    removeToken();
    clearStoredPermissions();
    setUser(null);
    setIsAuth(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuth, loading, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
};
