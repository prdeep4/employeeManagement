CREATE TABLE [designations] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [designation_name] NVARCHAR(100) NULL,
    [description] NVARCHAR(MAX) NULL
);
GO
