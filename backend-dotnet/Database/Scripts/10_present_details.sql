CREATE TABLE [present_details] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NULL,
    [employee_code] NVARCHAR(50) NULL,
    [joining_date] DATETIME NULL,
    [department_id] BIGINT NULL,
    [designation_id] BIGINT NULL,
    [project_id] BIGINT NULL,
    [work_location] NVARCHAR(200) NULL,
    [employment_type] NVARCHAR(100) NULL,
    [reporting_manager_id] BIGINT NULL,
    [official_email] NVARCHAR(255) NULL,
    [official_phone] NVARCHAR(20) NULL,
    [status] NVARCHAR(50) NULL,
    [appraisal_date] DATETIME NULL,
    [next_appraisal_date] DATETIME NULL,
    [shift_id] BIGINT NULL,
    CONSTRAINT [FK_present_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id]),
    CONSTRAINT [FK_present_departments] FOREIGN KEY ([department_id]) REFERENCES [departments]([id]),
    CONSTRAINT [FK_present_designations] FOREIGN KEY ([designation_id]) REFERENCES [designations]([id]),
    CONSTRAINT [FK_present_projects] FOREIGN KEY ([project_id]) REFERENCES [projects]([id]),
    CONSTRAINT [FK_present_manager] FOREIGN KEY ([reporting_manager_id]) REFERENCES [users]([id])
);
GO
