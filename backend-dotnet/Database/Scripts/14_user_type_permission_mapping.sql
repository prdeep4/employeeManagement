CREATE TABLE [user_type_permission_mapping] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_type_id] BIGINT NULL,
    [permission_id] BIGINT NULL,
    CONSTRAINT [FK_mapping_user_types] FOREIGN KEY ([user_type_id]) REFERENCES [user_types]([id]),
    CONSTRAINT [FK_mapping_permissions] FOREIGN KEY ([permission_id]) REFERENCES [system_permissions]([id])
);
GO
