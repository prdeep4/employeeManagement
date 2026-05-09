CREATE TABLE [departments] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [department_name] NVARCHAR(100) NULL,
    [description] NVARCHAR(MAX) NULL
);
GO
