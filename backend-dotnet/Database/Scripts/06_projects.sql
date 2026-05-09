CREATE TABLE [projects] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [project_name] NVARCHAR(200) NULL,
    [client_name] NVARCHAR(200) NULL,
    [description] NVARCHAR(MAX) NULL,
    [status] NVARCHAR(50) NULL
);
GO
