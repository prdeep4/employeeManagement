CREATE TABLE [system_permissions] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [controller_name] NVARCHAR(100) NULL,
    [action_name] NVARCHAR(100) NULL,
    [permission] NVARCHAR(100) NULL
);
GO
