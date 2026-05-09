-- Drop old table if it exists (safe for fresh installs)
IF OBJECT_ID('dsr_tasks', 'U') IS NOT NULL DROP TABLE [dsr_tasks];
IF OBJECT_ID('dsr_submissions', 'U') IS NOT NULL DROP TABLE [dsr_submissions];
IF OBJECT_ID('dsrs', 'U') IS NOT NULL DROP TABLE [dsrs];
GO

CREATE TABLE [dsr_submissions] (
    [id]                   BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id]              BIGINT NOT NULL,
    [dsr_date]             DATE NOT NULL,
    [status]               NVARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    [manager_remarks]      NVARCHAR(MAX) NULL,
    [reviewed_by_user_id]  BIGINT NULL,
    [reviewed_at]          DATETIME NULL,
    [submitted_at]         DATETIME NULL,
    CONSTRAINT [FK_dsrsub_users]    FOREIGN KEY ([user_id])             REFERENCES [users]([id]),
    CONSTRAINT [FK_dsrsub_reviewer] FOREIGN KEY ([reviewed_by_user_id]) REFERENCES [users]([id]),
    CONSTRAINT [UQ_dsrsub_user_date] UNIQUE ([user_id], [dsr_date]),
    CONSTRAINT [CK_dsrsub_status] CHECK ([status] IN ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED'))
);
GO

CREATE TABLE [dsr_tasks] (
    [id]               BIGINT IDENTITY(1,1) PRIMARY KEY,
    [submission_id]    BIGINT NOT NULL,
    [project_id]       BIGINT NOT NULL,
    [task_title]       NVARCHAR(300) NOT NULL,
    [task_description] NVARCHAR(MAX) NULL,
    [hours_worked]     DECIMAL(5,2) NOT NULL,
    CONSTRAINT [FK_dsrtask_submission] FOREIGN KEY ([submission_id]) REFERENCES [dsr_submissions]([id]) ON DELETE CASCADE,
    CONSTRAINT [FK_dsrtask_project]    FOREIGN KEY ([project_id])    REFERENCES [projects]([id]),
    CONSTRAINT [CK_dsrtask_hours] CHECK ([hours_worked] > 0)
);
GO
