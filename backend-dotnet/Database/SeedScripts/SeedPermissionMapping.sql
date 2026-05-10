-- Assign core system permissions to HR / Admin-style user types (idempotent)
-- Run after SeedPermissions.sql so rows exist in system_permissions.

INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
SELECT ut.id, sp.id
FROM user_types ut
CROSS JOIN system_permissions sp
WHERE (ut.type_name LIKE '%Admin%' OR ut.type_name LIKE '%HR%')
  AND sp.[permission] IN (
      'USER_CREATE',
      'USER_GET_ALL',
      'USER_UPDATE',
      'USER_DELETE',
      'MENU_DASHBOARD',
      'MENU_USERS',
      'MENU_EMPLOYEES_WORKSPACE',
      'MENU_REPORTING_HIERARCHY',
      'MENU_CREDENTIALS',
      'MENU_MASTER_DATA',
      'MENU_APPROVALS',
      'AUTH_CREATE_CREDENTIAL',
      'DSR_APPROVE',
      'DSR_REJECT',
      'DEPARTMENT_CREATE',
      'DEPARTMENT_UPDATE',
      'DEPARTMENT_DELETE',
      'DESIGNATION_CREATE',
      'DESIGNATION_UPDATE',
      'DESIGNATION_DELETE',
      'PROJECT_CREATE',
      'PROJECT_UPDATE',
      'PROJECT_DELETE'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM user_type_permission_mapping m
      WHERE m.user_type_id = ut.id
        AND m.permission_id = sp.id
  );
GO
