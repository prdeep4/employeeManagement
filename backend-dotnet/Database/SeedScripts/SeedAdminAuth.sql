SET NOCOUNT ON;

IF NOT EXISTS (SELECT 1 FROM [user_types] WHERE [type_name] = N'HR')
    INSERT INTO [user_types] ([type_name]) VALUES (N'HR');

DECLARE @AdminTypeId BIGINT = (SELECT TOP (1) [id] FROM [user_types] WHERE [type_name] = N'HR');

IF NOT EXISTS (SELECT 1 FROM [users] WHERE [email_id] = N'kamlesh@admin.com')
BEGIN
    INSERT INTO [users] ([first_name], [surname], [role], [email_id], [user_type_id])
    VALUES (N'Kamlesh', N'Bijaraniya', N'HR', N'kamlesh@admin.com', @AdminTypeId);
END

DECLARE @AdminUserId BIGINT = (SELECT TOP (1) [id] FROM [users] WHERE [email_id] = N'kamlesh@admin.com');

IF @AdminUserId IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM [auths] WHERE [email] = N'kamlesh@admin.com')
BEGIN
    INSERT INTO [auths] ([user_id], [email], [password], [user_type_id])
    VALUES (
        @AdminUserId,
        N'kamlesh@admin.com',
        N'$2a$11$pjx0u/tiO4I91oPBaelMluPGVI0/7cDBGXDDSiKYhAVPOKAwZpjVO',
        @AdminTypeId
    );
END
GO
