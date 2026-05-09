CREATE TABLE [auths] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NULL,
    [email] NVARCHAR(255) NULL,
    [password] NVARCHAR(MAX) NULL,
    [user_type_id] BIGINT NULL,
    CONSTRAINT [FK_auths_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id]),
    CONSTRAINT [FK_auths_user_types] FOREIGN KEY ([user_type_id]) REFERENCES [user_types]([id])
);
GO
