-- Seed Holidays configuration permission for HR-style users
IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE [permission] = 'HOLIDAY_CONFIG_MANAGE')
    INSERT INTO system_permissions (controller_name, action_name, [permission])
    VALUES ('HolidaysController', 'Config', 'HOLIDAY_CONFIG_MANAGE');
GO

-- Assign HOLIDAY_CONFIG_MANAGE to Admin/HR user types
DECLARE @HolPermId BIGINT = (SELECT id FROM system_permissions WHERE [permission] = 'HOLIDAY_CONFIG_MANAGE');
IF @HolPermId IS NOT NULL
BEGIN
    INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
    SELECT ut.id, @HolPermId
    FROM user_types ut
    WHERE (ut.type_name LIKE '%Admin%' OR ut.type_name LIKE '%HR%')
      AND NOT EXISTS (
          SELECT 1 FROM user_type_permission_mapping
          WHERE user_type_id = ut.id AND permission_id = @HolPermId
      );
END
GO
