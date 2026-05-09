CREATE TABLE [users] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [first_name] NVARCHAR(100) NULL,
    [surname] NVARCHAR(100) NULL,
    [role] NVARCHAR(100) NULL,
    [email_id] NVARCHAR(255) NULL,
    [user_type_id] BIGINT NULL,
    CONSTRAINT [FK_users_user_types] FOREIGN KEY ([user_type_id]) REFERENCES [user_types]([id])
);
GO
