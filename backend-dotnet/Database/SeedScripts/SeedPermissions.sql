-- Seed core system permissions into system_permissions (idempotent, no fixed ids)

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'USER_CREATE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('USER', 'CREATE', 'USER_CREATE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'USER_GET_ALL')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('USER', 'GET_ALL', 'USER_GET_ALL');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'USER_UPDATE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('USER', 'UPDATE', 'USER_UPDATE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'USER_DELETE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('USER', 'DELETE', 'USER_DELETE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_DASHBOARD')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('MENU', 'DASHBOARD', 'MENU_DASHBOARD');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_USERS')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('MENU', 'USERS', 'MENU_USERS');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_EMPLOYEES_WORKSPACE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('MENU', 'EMPLOYEES_WORKSPACE', 'MENU_EMPLOYEES_WORKSPACE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_REPORTING_HIERARCHY')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('MENU', 'REPORTING_HIERARCHY', 'MENU_REPORTING_HIERARCHY');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_CREDENTIALS')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('MENU', 'CREDENTIALS', 'MENU_CREDENTIALS');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_MASTER_DATA')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('MENU', 'MASTER_DATA', 'MENU_MASTER_DATA');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_APPROVALS')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('MENU', 'APPROVALS', 'MENU_APPROVALS');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'AUTH_CREATE_CREDENTIAL')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('AUTH', 'CREATE_CREDENTIAL', 'AUTH_CREATE_CREDENTIAL');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DSR_APPROVE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DSR', 'APPROVE', 'DSR_APPROVE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DSR_REJECT')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DSR', 'REJECT', 'DSR_REJECT');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DEPARTMENT_CREATE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DEPARTMENT', 'CREATE', 'DEPARTMENT_CREATE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DEPARTMENT_UPDATE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DEPARTMENT', 'UPDATE', 'DEPARTMENT_UPDATE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DEPARTMENT_DELETE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DEPARTMENT', 'DELETE', 'DEPARTMENT_DELETE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DESIGNATION_CREATE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DESIGNATION', 'CREATE', 'DESIGNATION_CREATE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DESIGNATION_UPDATE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DESIGNATION', 'UPDATE', 'DESIGNATION_UPDATE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DESIGNATION_DELETE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DESIGNATION', 'DELETE', 'DESIGNATION_DELETE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'PROJECT_CREATE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('PROJECT', 'CREATE', 'PROJECT_CREATE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'PROJECT_UPDATE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('PROJECT', 'UPDATE', 'PROJECT_UPDATE');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'PROJECT_DELETE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('PROJECT', 'DELETE', 'PROJECT_DELETE');
GO
