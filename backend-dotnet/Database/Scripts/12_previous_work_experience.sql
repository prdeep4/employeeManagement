CREATE TABLE [previous_work_experience] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NULL,
    [company_name] NVARCHAR(200) NULL,
    [designation] NVARCHAR(100) NULL,
    [start_date] DATETIME NULL,
    [end_date] DATETIME NULL,
    [total_experience] NVARCHAR(50) NULL,
    [responsibilities] NVARCHAR(MAX) NULL,
    CONSTRAINT [FK_experience_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id])
);
GO
