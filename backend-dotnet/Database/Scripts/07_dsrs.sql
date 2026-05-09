CREATE TABLE [dsrs] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NULL,
    [project_id] BIGINT NULL,
    [dsr_date] DATETIME NULL,
    [work_done] NVARCHAR(MAX) NULL,
    [hours_spent] DECIMAL(18,2) NULL,
    CONSTRAINT [FK_dsrs_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id]),
    CONSTRAINT [FK_dsrs_projects] FOREIGN KEY ([project_id]) REFERENCES [projects]([id])
);
GO
