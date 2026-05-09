-- Seed DSR permissions into system_permissions
IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'MENU_DSR_REVIEW')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DsrController', 'Review', 'MENU_DSR_REVIEW');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'DSR_VIEW_ALL')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('DsrController', 'Admin', 'DSR_VIEW_ALL');
GO

-- Assign MENU_DSR_REVIEW to the Manager user type
DECLARE @ManagerTypeId BIGINT = (SELECT TOP 1 id FROM user_types WHERE type_name LIKE '%Manager%');
DECLARE @DsrReviewPermId BIGINT = (SELECT id FROM system_permissions WHERE [permission] = 'MENU_DSR_REVIEW');
IF @ManagerTypeId IS NOT NULL AND @DsrReviewPermId IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM user_type_permission_mapping
        WHERE user_type_id = @ManagerTypeId AND permission_id = @DsrReviewPermId
    )
    INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
    VALUES (@ManagerTypeId, @DsrReviewPermId);
GO

-- Assign DSR_VIEW_ALL to the Admin/HR user type
DECLARE @AdminTypeId BIGINT = (SELECT TOP 1 id FROM user_types WHERE type_name LIKE '%Admin%' OR type_name LIKE '%HR%');
DECLARE @DsrAdminPermId BIGINT = (SELECT id FROM system_permissions WHERE [permission] = 'DSR_VIEW_ALL');
IF @AdminTypeId IS NOT NULL AND @DsrAdminPermId IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM user_type_permission_mapping
        WHERE user_type_id = @AdminTypeId AND permission_id = @DsrAdminPermId
    )
    INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
    VALUES (@AdminTypeId, @DsrAdminPermId);
GO
