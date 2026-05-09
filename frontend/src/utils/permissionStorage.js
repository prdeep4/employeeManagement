const STORAGE_KEY = 'ems_user_permissions';

export function setStoredPermissions(list) {
  if (list === undefined || list === null) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function getStoredPermissions() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearStoredPermissions() {
  localStorage.removeItem(STORAGE_KEY);
}

export function hasRelativePermission(permissions, permissionKey) {
  if (!permissionKey || !Array.isArray(permissions)) {
    return false;
  }
  return permissions.includes(permissionKey);
}
