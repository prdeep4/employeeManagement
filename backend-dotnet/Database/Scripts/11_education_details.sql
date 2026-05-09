CREATE TABLE [education_details] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NULL,
    [qualification] NVARCHAR(100) NULL,
    [institute_name] NVARCHAR(200) NULL,
    [board_university] NVARCHAR(200) NULL,
    [passing_year] INT NULL,
    [percentage_or_cgpa] NVARCHAR(20) NULL,
    [specialization] NVARCHAR(100) NULL,
    CONSTRAINT [FK_education_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id])
);
GO
