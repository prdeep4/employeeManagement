import { jwtDecode } from 'jwt-decode';

export const setToken = (token) => {
  localStorage.setItem('jwtToken', token);
};

export const getToken = () => {
  return localStorage.getItem('jwtToken');
};

export const removeToken = () => {
  localStorage.removeItem('jwtToken');
};

export const getDecodedToken = () => {
  const token = getToken();
  if (!token) return null;
  try {
    return jwtDecode(token);
  } catch (error) {
    console.error('Failed to decode token', error);
    return null;
  }
};

export const isAuthenticated = () => {
  const token = getDecodedToken();
  if (!token) return false;
  // Check token expiration here if exp exists
  if (token.exp && token.exp * 1000 < Date.now()) {
    removeToken();
    return false;
  }
  return true;
};
