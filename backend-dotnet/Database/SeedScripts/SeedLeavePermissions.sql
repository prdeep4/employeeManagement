-- Seed Leaves permissions into system_permissions
IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_LEAVE_REVIEW')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('LeavesController', 'Review', 'MENU_LEAVE_REVIEW');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'LEAVE_VIEW_ALL')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('LeavesController', 'Admin', 'LEAVE_VIEW_ALL');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'LEAVE_CONFIG_MANAGE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('LeavesController', 'Config', 'LEAVE_CONFIG_MANAGE');
GO

-- Assign MENU_LEAVE_REVIEW to all Manager user types
DECLARE @LeaveReviewPermId BIGINT = (SELECT id FROM system_permissions WHERE [permission] = 'MENU_LEAVE_REVIEW');
IF @LeaveReviewPermId IS NOT NULL
BEGIN
    INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
    SELECT ut.id, @LeaveReviewPermId
    FROM user_types ut
    WHERE ut.type_name LIKE '%Manager%'
      AND NOT EXISTS (
          SELECT 1 FROM user_type_permission_mapping
          WHERE user_type_id = ut.id AND permission_id = @LeaveReviewPermId
      );
END
GO

-- Assign HR/Admin leave permissions to all Admin/HR user types
DECLARE @LeaveViewAllPermId BIGINT = (SELECT id FROM system_permissions WHERE [permission] = 'LEAVE_VIEW_ALL');
IF @LeaveViewAllPermId IS NOT NULL
BEGIN
    INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
    SELECT ut.id, @LeaveViewAllPermId
    FROM user_types ut
    WHERE (ut.type_name LIKE '%Admin%' OR ut.type_name LIKE '%HR%')
      AND NOT EXISTS (
          SELECT 1 FROM user_type_permission_mapping
          WHERE user_type_id = ut.id AND permission_id = @LeaveViewAllPermId
      );
END
GO

DECLARE @LeaveConfigPermId BIGINT = (SELECT id FROM system_permissions WHERE [permission] = 'LEAVE_CONFIG_MANAGE');
IF @LeaveConfigPermId IS NOT NULL
BEGIN
    INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
    SELECT ut.id, @LeaveConfigPermId
    FROM user_types ut
    WHERE (ut.type_name LIKE '%Admin%' OR ut.type_name LIKE '%HR%')
      AND NOT EXISTS (
          SELECT 1 FROM user_type_permission_mapping
          WHERE user_type_id = ut.id AND permission_id = @LeaveConfigPermId
      );
END
GO
