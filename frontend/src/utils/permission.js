import {
  clearStoredPermissions,
  getStoredPermissions,
  hasRelativePermission,
  setStoredPermissions,
} from './permissionStorage';

export { clearStoredPermissions, getStoredPermissions, hasRelativePermission };

export const hasPermission = (permissions, controller, action) => {
  if (!permissions || !Array.isArray(permissions)) return false;
  return permissions.some(
    (perm) => perm.controllerName === controller && perm.actionName === action
  );
};

export const getUserPermissions = async (apiInstance) => {
  try {
    const response = await apiInstance.get('/permissions');
    const data = Array.isArray(response.data) ? response.data : [];
    setStoredPermissions(data);
    return data;
  } catch (error) {
    console.error('Error fetching permissions', error);
    const cached = getStoredPermissions();
    return cached.length > 0 ? cached : [];
  }
};
